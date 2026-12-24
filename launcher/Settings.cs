using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.IO;
using System.Linq;
using System.Text.RegularExpressions;
using System.Web.Script.Serialization;
using System.Windows;

// Valeurs changées dans le lanceur, gardées dans launcher/settings.json ; back/.env n'est jamais modifié
static class Settings
{
    static readonly string file = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "settings.json");
    static readonly Dictionary<string, string> values = Load();

    public static string Get(string name)
    {
        string value;
        return values.TryGetValue(name, out value) ? value : null;
    }

    public static void Set(string name, string value)
    {
        if (value == null) values.Remove(name);
        else values[name] = value;
        File.WriteAllText(file, new JavaScriptSerializer().Serialize(values));
    }

    static Dictionary<string, string> Load()
    {
        try
        {
            if (File.Exists(file))
                return new JavaScriptSerializer().Deserialize<Dictionary<string, string>>(File.ReadAllText(file)) ?? new Dictionary<string, string>();
        }
        catch (ArgumentException) { }
        catch (InvalidOperationException) { }
        return new Dictionary<string, string>();
    }
}

// Une ligne de back/.env, avec la valeur éventuellement changée dans le lanceur
class EnvVariable : INotifyPropertyChanged
{
    static readonly Regex secret = new Regex("KEY|PASSWORD|SECRET|TOKEN");

    public event PropertyChangedEventHandler PropertyChanged;

    public string Section { get; private set; }
    public string Name { get; private set; }
    public string Hint { get; private set; }
    public string FileValue { get; private set; }
    public bool IsSecret { get { return secret.IsMatch(Name); } }
    public bool IsChanged { get { return Settings.Get(Name) != null; } }
    public Visibility HintVisibility { get { return Hint == "" ? Visibility.Collapsed : Visibility.Visible; } }
    public Visibility ResetVisibility { get { return IsChanged ? Visibility.Visible : Visibility.Hidden; } }

    public string Value
    {
        get { return Settings.Get(Name) ?? FileValue; }
        set
        {
            string text = value.Trim();
            Settings.Set(Name, text == FileValue ? null : text);
            if (PropertyChanged != null) PropertyChanged(this, new PropertyChangedEventArgs(null));
        }
    }

    public void Reset() { Value = FileValue; }

    // « # --- Titre --- » ouvre une section ; un autre commentaire décrit la variable qui suit
    public static List<EnvVariable> ReadAll()
    {
        var variables = new List<EnvVariable>();
        string file = Path.Combine(Paths.Back, ".env");
        if (!File.Exists(file)) return variables;

        string section = "Général", hint = "";
        foreach (string line in File.ReadAllLines(file).Select(l => l.Trim()))
        {
            int equal = line.IndexOf('=');
            if (line.StartsWith("# ---"))
            {
                section = line.Trim('#', '-', ' ');
                hint = "";
            }
            else if (line.StartsWith("#")) hint = (hint + " " + line.TrimStart('#', ' ')).Trim();
            else if (equal > 0)
            {
                variables.Add(new EnvVariable
                {
                    Section = section,
                    Name = line.Substring(0, equal).Trim(),
                    Hint = hint,
                    FileValue = line.Substring(equal + 1).Trim().Trim('"')
                });
                hint = "";
            }
        }
        return variables;
    }

    public static Dictionary<string, string> Resolve()
    {
        var env = new Dictionary<string, string>();
        foreach (EnvVariable variable in ReadAll())
        {
            int port;
            string value = variable.Value;
            if (variable.Name.EndsWith("_PORT") && !(int.TryParse(value, out port) && port >= 1 && port <= 65535))
                throw new Exception(variable.Name + " n'est pas un port valide : « " + value + " ».");
            env[variable.Name] = value;
        }
        return env;
    }

    public static string Get(Dictionary<string, string> env, string name, string defaultValue)
    {
        string value;
        return env.TryGetValue(name, out value) && value != "" ? value : defaultValue;
    }
}
