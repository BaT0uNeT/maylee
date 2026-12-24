using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Diagnostics;
using System.Linq;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Controls.Primitives;
using System.Windows.Data;
using System.Windows.Input;
using System.Windows.Interop;
using System.Windows.Markup;
using System.Windows.Media;
using System.Windows.Threading;

class Launcher
{
    const int MaxLogLength = 400000;

    readonly DockerService docker = new DockerService();
    readonly JavaService extractor;
    readonly List<Service> services;
    readonly Dictionary<Service, TextBox> logs = new Dictionary<Service, TextBox>();
    readonly Window window;
    readonly ListBox list;
    bool closing, variablesOpen;

    [STAThread]
    static void Main()
    {
        bool first;
        using (new Mutex(true, "MayleeLauncher", out first))
        {
            if (!first)
            {
                MessageBox.Show("Maylee Launcher est déjà ouvert.", "Maylee Launcher");
                return;
            }
            new Application().Run(new Launcher().window);
        }
    }

    Launcher()
    {
        extractor = new JavaService("Extractor", "worker-extractor", docker);
        services = new List<Service>
        {
            docker,
            new JavaService("API", "maylee-api", docker),
            extractor,
            new JavaService("Recipe generator", "worker-recipe-generator", docker),
            new JavaService("Price history", "worker-price-history", docker),
            new FetcherService(docker),
            new FrontService()
        };
        services.Add(new BackBuildService(services.OfType<JavaService>()));
        services.Add(new FrontBuildService());

        window = (Window)XamlReader.Load(Assembly.GetExecutingAssembly().GetManifestResourceStream("Launcher.xaml"));
        list = Find<ListBox>("Services");
        foreach (Service service in services) logs[service] = CreateLog();

        list.ItemsSource = services;
        list.SelectionChanged += (s, e) => ShowVariables(false);
        list.AddHandler(ButtonBase.ClickEvent, new RoutedEventHandler(OnRowClick));
        list.SelectedIndex = 0;
        Find<Button>("StartAll").Click += (s, e) => StartAll();
        Find<Button>("StopAll").Click += async (s, e) => await StopAllAsync(services);
        Find<Button>("ToggleVariables").Click += (s, e) => ShowVariables(!variablesOpen);
        Find<ItemsControl>("Variables").AddHandler(ButtonBase.ClickEvent, new RoutedEventHandler(OnResetClick));
        Find<Button>("ClearLog").Click += (s, e) => logs[(Service)list.SelectedItem].Clear();
        window.SourceInitialized += (s, e) => UseDarkTitleBar();
        window.Closing += OnClosing;

        Every(150, FlushLogs);
        Every(5000, () => { var ignored = docker.RefreshAsync(); });
        var first = docker.RefreshAsync();
    }

    T Find<T>(string name) where T : class { return (T)window.FindName(name); }

    static void Every(int milliseconds, Action action)
    {
        var timer = new DispatcherTimer { Interval = TimeSpan.FromMilliseconds(milliseconds) };
        timer.Tick += (s, e) => action();
        timer.Start();
    }

    async void OnRowClick(object sender, RoutedEventArgs e)
    {
        var button = e.OriginalSource as Button;
        if (button == null) return;
        var service = (Service)button.DataContext;
        list.SelectedItem = service;
        if ((string)button.Tag == "open") Process.Start(service.Url);
        else if ((string)button.Tag == "rebuild") await ((JavaService)service).RebuildAsync();
        else if (service.IsActive) await service.StopAsync();
        else await service.StartAsync();
    }

    async void StartAll()
    {
        // L'extractor crée le topic que price-history refuse de ne pas trouver
        var front = services.OfType<FrontService>().Single().StartAsync();
        await extractor.StartAsync();
        if (extractor.State != State.Running) return;
        foreach (Service service in services.Where(s => s.IsLongRunning)) { var ignored = service.StartAsync(); }
    }

    // Docker en dernier : les autres s'en servent pour finir proprement
    async Task StopAllAsync(IEnumerable<Service> targets)
    {
        await Task.WhenAll(targets.Where(s => s != docker || s.State == State.Starting).Select(s => s.StopAsync()));
        if (targets.Contains(docker)) await docker.StopAsync();
    }

    async void OnClosing(object sender, CancelEventArgs e)
    {
        // Une saisie n'est enregistrée qu'en quittant son champ
        var box = Keyboard.FocusedElement as TextBox;
        var binding = box == null ? null : box.GetBindingExpression(TextBox.TextProperty);
        if (binding != null) binding.UpdateSource();

        var programs = services.Where(s => s != docker && s.IsActive).ToList();
        if (closing || programs.Count == 0) return;
        e.Cancel = true;
        var answer = MessageBox.Show(window, "Fermer arrête les services lancés ici. Les conteneurs Docker restent en marche.",
            "Maylee Launcher", MessageBoxButton.OKCancel);
        if (answer != MessageBoxResult.OK) return;
        window.IsEnabled = false;
        await StopAllAsync(programs);
        closing = true;
        // Hors de l'événement Closing, où Close() est interdit
        var ignored = window.Dispatcher.BeginInvoke(new Action(window.Close));
    }

    TextBox CreateLog()
    {
        var box = new TextBox
        {
            IsReadOnly = true,
            IsUndoEnabled = false,
            Background = Brushes.Transparent,
            Foreground = new SolidColorBrush(Color.FromRgb(0xD9, 0xD5, 0xEE)),
            BorderThickness = new Thickness(0),
            FontFamily = new FontFamily("Cascadia Mono, Consolas"),
            FontSize = 12,
            TextWrapping = TextWrapping.Wrap,
            VerticalScrollBarVisibility = ScrollBarVisibility.Auto,
            Visibility = Visibility.Collapsed
        };
        Find<Grid>("Logs").Children.Add(box);
        return box;
    }

    void ShowLog()
    {
        var selected = (Service)list.SelectedItem;
        if (selected == null) return;
        foreach (var pair in logs) pair.Value.Visibility = pair.Key == selected ? Visibility.Visible : Visibility.Collapsed;
        Find<TextBlock>("PanelTitle").Text = "Logs · " + selected.Name + " (" + selected.Detail + ")";
        logs[selected].ScrollToEnd();
    }

    // Le panneau de droite montre soit les logs du service choisi, soit les variables
    void ShowVariables(bool open)
    {
        variablesOpen = open;
        Find<FrameworkElement>("VariablesPanel").Visibility = open ? Visibility.Visible : Visibility.Collapsed;
        Find<Grid>("Logs").Visibility = open ? Visibility.Collapsed : Visibility.Visible;
        Find<Button>("ClearLog").Visibility = Find<Grid>("Logs").Visibility;
        Find<Button>("ToggleVariables").Content = open ? "Voir les logs" : "Variables";
        if (!open)
        {
            ShowLog();
            return;
        }
        Find<TextBlock>("PanelTitle").Text = "Variables d'environnement";
        // FLYER_WEEK se choisit sur la ligne du fetcher
        var variables = new ListCollectionView(EnvVariable.ReadAll().Where(v => v.Name != "FLYER_WEEK").ToList());
        variables.GroupDescriptions.Add(new PropertyGroupDescription("Section"));
        Find<ItemsControl>("Variables").ItemsSource = variables;
    }

    void OnResetClick(object sender, RoutedEventArgs e)
    {
        var button = e.OriginalSource as Button;
        if (button != null) ((EnvVariable)button.DataContext).Reset();
    }

    void FlushLogs()
    {
        foreach (var pair in logs)
        {
            var text = new StringBuilder();
            string line;
            while (pair.Key.Pending.TryDequeue(out line)) text.AppendLine(line);
            if (text.Length == 0) continue;

            TextBox box = pair.Value;
            // Ne pas ramener en bas quelqu'un qui relit plus haut
            bool atEnd = box.VerticalOffset + box.ViewportHeight >= box.ExtentHeight - 20;
            box.AppendText(text.ToString());
            if (box.Text.Length > MaxLogLength) box.Text = box.Text.Substring(box.Text.Length - MaxLogLength / 2);
            if (atEnd) box.ScrollToEnd();
        }
    }

    void UseDarkTitleBar()
    {
        int enabled = 1;
        DwmSetWindowAttribute(new WindowInteropHelper(window).Handle, 20, ref enabled, sizeof(int));
    }

    [DllImport("dwmapi.dll")] static extern int DwmSetWindowAttribute(IntPtr window, int attribute, ref int value, int size);
}
