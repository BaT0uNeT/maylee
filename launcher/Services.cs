using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.ComponentModel;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Windows;

enum State { Stopped, Starting, Running, Stopping, Done, Failed }

abstract class Service : INotifyPropertyChanged
{
    static readonly Regex ansi = new Regex(@"\x1B\[[0-9;?]*[A-Za-z]");

    public readonly ConcurrentQueue<string> Pending = new ConcurrentQueue<string>();
    protected bool stopRequested;
    Process current;
    Task running;
    TaskCompletionSource<bool> ready;
    protected TaskCompletionSource<bool> stopSignal;

    public event PropertyChangedEventHandler PropertyChanged;

    public string Name { get; set; }
    public string Detail { get; set; }
    public string Url { get; set; }
    public State State { get; private set; }
    public string Status { get; private set; }

    public bool IsActive { get { return State == State.Starting || State == State.Running || State == State.Stopping; } }
    public bool CanToggle { get { return State != State.Stopping; } }
    public string ActionLabel { get { return IsActive ? "Arrêter" : StartLabel; } }
    protected virtual string StartLabel { get { return "Lancer"; } }
    // Fait partie de « Tout lancer »
    public virtual bool IsLongRunning { get { return true; } }
    public string ActionColor { get { return IsActive ? "#322D4D" : "#5B3FE8"; } }
    public Visibility OpenVisibility { get { return Url != null && State == State.Running ? Visibility.Visible : Visibility.Collapsed; } }
    public virtual Visibility OptionsVisibility { get { return Visibility.Collapsed; } }
    public virtual Visibility RebuildVisibility { get { return Visibility.Collapsed; } }
    public virtual bool CanRebuild { get { return false; } }

    public string StateColor
    {
        get
        {
            switch (State)
            {
                case State.Running:
                case State.Done: return "#3DDC97";
                case State.Starting:
                case State.Stopping: return "#FFC83D";
                case State.Failed: return "#FF6B5E";
                default: return "#5A5478";
            }
        }
    }

    protected Service() { Status = "Arrêté"; }

    protected abstract Task RunAsync();

    // Rend vrai quand le service est prêt, faux s'il a échoué ou a été arrêté avant
    public virtual Task<bool> StartAsync()
    {
        if (!IsActive)
        {
            stopRequested = false;
            ready = new TaskCompletionSource<bool>();
            stopSignal = new TaskCompletionSource<bool>();
            Set(State.Starting, "Démarrage…");
            running = RunGuardedAsync();
        }
        return ready.Task;
    }

    async Task RunGuardedAsync()
    {
        try
        {
            await RunAsync();
        }
        catch (Exception e)
        {
            Log(e.Message);
            Set(State.Failed, "Erreur, voir les logs");
        }
        if (stopRequested) Set(State.Stopped, "Arrêté");
        ready.TrySetResult(State == State.Running || State == State.Done);
    }

    public virtual async Task StopAsync()
    {
        if (State == State.Stopping) await running;
        if (State != State.Starting && State != State.Running) return;
        stopRequested = true;
        stopSignal.TrySetResult(false);
        Set(State.Stopping, "Arrêt…");
        if (current != null) await ProcessTools.StopAsync(current);
        await running;
    }

    protected async Task<int> ExecAsync(string file, string args, string folder, IDictionary<string, string> env, Action<string> output)
    {
        current = ProcessTools.Start(file, args, folder, env, output);
        try { return await ProcessTools.WaitAsync(current); }
        finally { current = null; }
    }

    protected void MarkReady()
    {
        if (State != State.Starting) return;
        Set(State.Running, "En marche");
        ready.TrySetResult(true);
    }

    // Pour ce qui tourne déjà sans avoir été lancé ici
    protected void MarkAlreadyRunning()
    {
        ready = new TaskCompletionSource<bool>();
        stopSignal = new TaskCompletionSource<bool>();
        running = ready.Task;
        ready.SetResult(true);
        Set(State.Running, "En marche");
    }

    protected void Fail(string message)
    {
        Log(message);
        Set(State.Failed, "Erreur, voir les logs");
    }

    protected void Set(State state, string status)
    {
        if (State == state && Status == status) return;
        State = state;
        Status = status;
        if (PropertyChanged != null) PropertyChanged(this, new PropertyChangedEventArgs(null));
    }

    public void Log(string line) { Pending.Enqueue(ansi.Replace(line, "")); }
}

// Un programme qui tourne : jar Spring Boot ou serveur du front
abstract class ProgramService : Service
{
    protected string readyMarker;
    protected bool oneShot;

    // Deux builds Maven en même temps écriraient les mêmes modules communs
    protected static readonly SemaphoreSlim buildLock = new SemaphoreSlim(1);

    public override bool IsLongRunning { get { return !oneShot; } }

    // Faux si l'arrêt est demandé pendant l'attente
    protected async Task<bool> TakeBuildLockAsync()
    {
        while (!await buildLock.WaitAsync(200))
        {
            if (stopRequested) return false;
        }
        if (!stopRequested) return true;
        buildLock.Release();
        return false;
    }

    protected Task<int> MavenAsync(string args)
    {
        return ExecAsync("cmd.exe", "/c mvn -B -q " + args + " -DskipTests", Paths.Back,
            new Dictionary<string, string> { { "MAVEN_OPTS", "-Dstdout.encoding=UTF-8 -Dstderr.encoding=UTF-8" } }, Log);
    }

    protected async Task RunProgramAsync(string file, string args, string folder, IDictionary<string, string> env)
    {
        int code = await ExecAsync(file, args, folder, env, line =>
        {
            Log(line);
            if (line.Contains(readyMarker)) Application.Current.Dispatcher.BeginInvoke(new Action(MarkReady));
        });
        if (stopRequested) return;
        if (oneShot && code == 0) Set(State.Done, "Terminé à " + DateTime.Now.ToString("HH:mm"));
        else Fail("Le programme s'est arrêté (code " + code + ").");
    }
}

class FrontService : ProgramService
{
    public FrontService()
    {
        Name = "Front";
        Detail = "ng serve";
        readyMarker = "Local:";
    }

    protected override Task RunAsync()
    {
        string port = EnvVariable.Get(EnvVariable.Resolve(), "FRONT_PORT", "8100");
        Url = "http://localhost:" + port;
        return RunProgramAsync("node", "node_modules/@angular/cli/bin/ng.js serve --port " + port, Path.Combine(Paths.Root, "front"),
            new Dictionary<string, string> { { "NO_COLOR", "1" }, { "NG_CLI_ANALYTICS", "false" } });
    }
}

class JavaService : ProgramService
{
    public readonly string Module;
    readonly DockerService docker;
    bool forceBuild;

    public JavaService(string name, string module, DockerService docker)
    {
        Name = name;
        Detail = module;
        Module = module;
        this.docker = docker;
        readyMarker = "Started ";
    }

    protected virtual void AddOptions(Dictionary<string, string> env) { }

    // En cours de compilation, sans lancement prévu ensuite
    public bool IsCompileOnly { get; private set; }

    public override Visibility RebuildVisibility { get { return Visibility.Visible; } }

    // Un fetcher en marche finit d'abord de publier
    public override bool CanRebuild
    {
        get { return State != State.Starting && State != State.Stopping && !(oneShot && State == State.Running); }
    }

    // Pendant une compilation seule, demande aussi le lancement qui suit
    public override Task<bool> StartAsync()
    {
        IsCompileOnly = false;
        return base.StartAsync();
    }

    // Compile ce module même s'il est à jour ; relance le service s'il était en marche
    public async Task RebuildAsync()
    {
        if (!CanRebuild) return;
        bool relaunch = State == State.Running;
        await StopAsync();
        forceBuild = true;
        IsCompileOnly = !relaunch;
        await base.StartAsync();
    }

    protected override async Task RunAsync()
    {
        if (!await BuildAsync() || stopRequested) return;
        if (IsCompileOnly)
        {
            Set(State.Stopped, "Compilé à " + DateTime.Now.ToString("HH:mm"));
            return;
        }

        var env = EnvVariable.Resolve();
        AddOptions(env);

        if (docker.State != State.Running) Set(State.Starting, "Attend Docker…");
        if (!await await Task.WhenAny(docker.StartAsync(), stopSignal.Task))
        {
            if (!stopRequested) Fail("Docker n'est pas prêt : voir ses logs.");
            return;
        }
        if (stopRequested) return;

        Set(State.Starting, "Démarrage…");
        string javaHome = Environment.GetEnvironmentVariable("JAVA_HOME");
        string java = string.IsNullOrEmpty(javaHome) ? "java" : Path.Combine(javaHome, "bin", "java.exe");
        await RunProgramAsync(java,
            "-Dstdout.encoding=UTF-8 -Dstderr.encoding=UTF-8 -Dlogging.charset.console=UTF-8 -jar \"" + FindJar() + "\"",
            Paths.Back, env);
    }

    // Sans demande explicite, compile seulement si le code du module ou des modules communs a changé
    async Task<bool> BuildAsync()
    {
        Set(State.Starting, "Attend la compilation…");
        if (!await TakeBuildLockAsync()) return false;
        try
        {
            if (!forceBuild && !IsStale()) return true;
            forceBuild = false;
            Set(State.Starting, "Compilation…");
            Log("Compilation de " + Module + "…");
            DateTime start = DateTime.UtcNow;
            int code = await MavenAsync("-pl " + Module + " -am install");
            if (stopRequested) return false;
            if (code != 0)
            {
                Fail("La compilation a échoué.");
                return false;
            }
            MarkBuilt(start);
            Log("Compilation réussie.");
            return true;
        }
        finally { buildLock.Release(); }
    }

    public void MarkBuilt(DateTime start)
    {
        File.WriteAllText(StampFile, "");
        File.SetLastWriteTimeUtc(StampFile, start);
    }

    string StampFile { get { return Path.Combine(Paths.Back, Module, "target", ".launcher-build"); } }

    string FindJar()
    {
        string target = Path.Combine(Paths.Back, Module, "target");
        return Directory.Exists(target) ? Directory.GetFiles(target, Module + "-*.jar").FirstOrDefault(f => f.EndsWith(".jar")) : null;
    }

    bool IsStale()
    {
        string jar = FindJar();
        if (jar == null) return true;
        // Un fichier absent a une date de 1601
        DateTime built = new[] { jar, StampFile }.Max(f => File.GetLastWriteTimeUtc(f));
        var sources = new List<string> { Path.Combine(Paths.Back, "pom.xml") };
        foreach (string name in new[] { "maylee-common", "maylee-llm", Module })
        {
            string folder = Path.Combine(Paths.Back, name);
            sources.Add(Path.Combine(folder, "pom.xml"));
            sources.AddRange(Directory.GetFileSystemEntries(Path.Combine(folder, "src"), "*", SearchOption.AllDirectories));
        }
        return sources.Any(f => File.GetLastWriteTimeUtc(f) > built);
    }
}

class FetcherService : JavaService
{
    public string Week { get; set; }
    public bool UsePdf { get; set; }
    public override Visibility OptionsVisibility { get { return Visibility.Visible; } }

    public FetcherService(DockerService docker) : base("Fetcher", "worker-fetcher", docker)
    {
        oneShot = true;
        UsePdf = true;
        // Semaine ISO : celle du jeudi
        DateTime today = DateTime.Today;
        DateTime thursday = today.AddDays(3 - ((int)today.DayOfWeek + 6) % 7);
        Week = thursday.Year + "-W" + ((thursday.DayOfYear - 1) / 7 + 1).ToString("00");
    }

    protected override void AddOptions(Dictionary<string, string> env)
    {
        if (!Regex.IsMatch(Week, @"^\d{4}-W\d{2}$")) throw new Exception("Semaine attendue au format 2026-W46.");
        env["FLYER_WEEK"] = Week;
        if (!UsePdf)
        {
            env["FLYER_FILE"] = "";
            return;
        }
        if (EnvVariable.Get(env, "FLYER_FILE", "") != "") return;

        var folder = new DirectoryInfo(Path.Combine(Paths.Back, "flyers"));
        var pdf = folder.Exists ? folder.GetFiles("*.pdf").OrderByDescending(f => f.LastWriteTimeUtc).FirstOrDefault() : null;
        if (pdf == null) throw new Exception("Aucun PDF dans back/flyers.");
        env["FLYER_FILE"] = pdf.FullName;
    }
}

// Compile tout le back ; les services Java en marche sont arrêtés (Windows verrouille leur jar) puis relancés
class BackBuildService : ProgramService
{
    readonly List<JavaService> javaServices;

    protected override string StartLabel { get { return "Compiler"; } }

    public BackBuildService(IEnumerable<JavaService> javaServices)
    {
        Name = "Compilation du back";
        Detail = "mvn install";
        oneShot = true;
        this.javaServices = javaServices.ToList();
    }

    protected override async Task RunAsync()
    {
        Set(State.Starting, "Attend la compilation en cours…");
        if (!await TakeBuildLockAsync()) return;
        var stopped = javaServices.Where(s => s.IsActive).ToList();
        // Pas le fetcher : le relancer republierait le prospectus
        var relaunched = stopped.Where(s => s.IsLongRunning && !s.IsCompileOnly).ToList();
        try
        {
            if (stopped.Count > 0)
            {
                Set(State.Starting, "Arrêt des services…");
                Log("Arrêt de : " + string.Join(", ", stopped.Select(s => s.Name)));
                await Task.WhenAll(stopped.Select(s => s.StopAsync()));
            }
            if (stopRequested) return;

            Set(State.Starting, "Compilation…");
            Log("Compilation de tous les modules…");
            DateTime start = DateTime.UtcNow;
            int code = await MavenAsync("install");
            if (stopRequested) return;
            if (code != 0)
            {
                Fail("La compilation a échoué." + (stopped.Count > 0 ? " Les services arrêtés ne sont pas relancés." : ""));
                return;
            }
            foreach (JavaService service in javaServices) service.MarkBuilt(start);
        }
        finally { buildLock.Release(); }

        Log("Compilation réussie.");
        Set(State.Done, "Compilé à " + DateTime.Now.ToString("HH:mm"));
        foreach (JavaService service in relaunched) { var ignored = service.StartAsync(); }
    }
}

class FrontBuildService : ProgramService
{
    protected override string StartLabel { get { return "Compiler"; } }

    public FrontBuildService()
    {
        Name = "Compilation du front";
        Detail = "ng build, dans front/www";
        oneShot = true;
    }

    protected override async Task RunAsync()
    {
        Set(State.Starting, "Compilation…");
        int code = await ExecAsync("node", "node_modules/@angular/cli/bin/ng.js build", Path.Combine(Paths.Root, "front"),
            new Dictionary<string, string> { { "NO_COLOR", "1" }, { "NG_CLI_ANALYTICS", "false" } }, Log);
        if (stopRequested) return;
        if (code == 0) Set(State.Done, "Compilé à " + DateTime.Now.ToString("HH:mm"));
        else Fail("La compilation a échoué.");
    }
}

class DockerService : Service
{
    static readonly Dictionary<string, string> noEnv = new Dictionary<string, string>();
    const string DesktopPath = @"C:\Program Files\Docker\Docker\Docker Desktop.exe";
    bool refreshing;

    public DockerService()
    {
        Name = "Docker";
        Detail = "Kafka, Kafbat UI, Postgres";
        Url = UiUrl();
    }

    static string UiUrl()
    {
        var port = EnvVariable.ReadAll().FirstOrDefault(v => v.Name == "KAFKA_UI_PORT");
        return "http://localhost:" + (port == null ? "8090" : port.Value);
    }

    protected override async Task RunAsync()
    {
        var env = EnvVariable.Resolve();
        Url = UiUrl();
        if (!await SucceedsAsync("info"))
        {
            if (stopRequested) return;
            Set(State.Starting, "Ouverture de Docker Desktop…");
            Process.Start(DesktopPath);
            if (!await RetryAsync("info"))
            {
                if (!stopRequested) Fail("Docker Desktop ne répond pas.");
                return;
            }
        }
        if (stopRequested) return;

        Set(State.Starting, "Démarrage des conteneurs…");
        int code = await ExecAsync("docker", "compose --progress plain up -d", Paths.Back, env, Log);
        if (stopRequested) return;
        if (code != 0)
        {
            Fail("docker compose a échoué.");
            return;
        }

        Set(State.Starting, "Attend Kafka et Postgres…");
        bool ok = await RetryAsync("exec maylee-postgres pg_isready -h localhost")
            && await RetryAsync("exec maylee-kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server kafka:19092 --list");
        if (stopRequested) return;
        if (!ok)
        {
            Fail("Kafka ou Postgres ne répond pas.");
            return;
        }
        Log("Kafka et Postgres sont prêts.");
        MarkReady();
    }

    public override async Task StopAsync()
    {
        bool wasActive = State == State.Starting || State == State.Running;
        await base.StopAsync();
        if (!wasActive) return;
        Set(State.Stopping, "Arrêt…");
        int code = await ExecAsync("docker", "compose --progress plain stop", Paths.Back, noEnv, Log);
        if (code == 0) Set(State.Stopped, "Arrêté");
        else Fail("docker compose stop a échoué.");
    }

    // Suit aussi les conteneurs lancés ou arrêtés en dehors du lanceur
    public async Task RefreshAsync()
    {
        if (refreshing || State == State.Starting || State == State.Stopping) return;
        refreshing = true;
        try
        {
            State before = State;
            var names = new ConcurrentQueue<string>();
            var process = ProcessTools.Start("docker", "compose ps --services --status running", Paths.Back, noEnv, names.Enqueue);
            int code = await ProcessTools.WaitAsync(process);
            if (State != before) return;
            int count = code == 0 ? names.Count(n => n.Trim().Length > 0) : 0;
            if (count >= 3 && State != State.Running) MarkAlreadyRunning();
            else if (count < 3 && State == State.Running) Set(State.Stopped, count == 0 ? "Arrêté" : count + " conteneurs sur 3");
        }
        catch (Win32Exception) { }
        finally { refreshing = false; }
    }

    async Task<bool> SucceedsAsync(string args)
    {
        return await ExecAsync("docker", args, Paths.Back, noEnv, delegate { }) == 0;
    }

    async Task<bool> RetryAsync(string args)
    {
        DateTime limit = DateTime.Now.AddMinutes(2);
        while (!stopRequested && DateTime.Now < limit)
        {
            if (await SucceedsAsync(args)) return true;
            await Task.Delay(1000);
        }
        return false;
    }
}

static class Paths
{
    public static readonly string Root = Path.GetFullPath(Path.Combine(AppDomain.CurrentDomain.BaseDirectory, ".."));
    public static readonly string Back = Path.Combine(Root, "back");
}
