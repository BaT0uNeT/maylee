using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Threading.Tasks;

static class ProcessTools
{
    static readonly IntPtr job = CreateKillOnCloseJob();
    static readonly object consoleLock = new object();
    static readonly ConsoleHandler ignoreCtrlC = delegate { return true; };

    static ProcessTools()
    {
        // Selon d'où le lanceur est ouvert, ses enfants hériteraient d'un Ctrl+C désactivé
        SetConsoleCtrlHandler(null, false);
    }

    public static Process Start(string file, string args, string folder, IDictionary<string, string> env, Action<string> output)
    {
        var info = new ProcessStartInfo(file, args)
        {
            WorkingDirectory = folder,
            UseShellExecute = false,
            CreateNoWindow = true,
            // Entrée gardée ouverte : certains outils s'arrêtent quand elle se ferme
            RedirectStandardInput = true,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            StandardOutputEncoding = Encoding.UTF8,
            StandardErrorEncoding = Encoding.UTF8
        };
        foreach (var pair in env) info.EnvironmentVariables[pair.Key] = pair.Value;

        var process = new Process { StartInfo = info };
        process.OutputDataReceived += (s, e) => { if (e.Data != null) output(e.Data); };
        process.ErrorDataReceived += (s, e) => { if (e.Data != null) output(e.Data); };
        process.Start();
        AssignProcessToJobObject(job, process.Handle);
        process.BeginOutputReadLine();
        process.BeginErrorReadLine();
        return process;
    }

    public static Task<int> WaitAsync(Process process)
    {
        return Task.Run(() =>
        {
            // Avec un délai, WaitForExit n'attend pas les sous-processus qui gardent la sortie ouverte
            while (!process.WaitForExit(1000)) { }
            Thread.Sleep(200);
            return process.ExitCode;
        });
    }

    // Ctrl+C d'abord (le consumer quitte son groupe Kafka proprement), puis arrêt forcé
    public static Task StopAsync(Process process)
    {
        return Task.Run(() =>
        {
            // Un script batch répondrait à Ctrl+C par une question
            if (process.StartInfo.FileName != "cmd.exe")
            {
                SendCtrlC(process);
                process.WaitForExit(10000);
            }
            Kill(process);
        });
    }

    public static void Kill(Process process)
    {
        if (process.HasExited) return;
        using (var kill = Process.Start(new ProcessStartInfo("taskkill", "/PID " + process.Id + " /T /F")
            { UseShellExecute = false, CreateNoWindow = true }))
        {
            kill.WaitForExit();
        }
    }

    static void SendCtrlC(Process process)
    {
        lock (consoleLock)
        {
            if (process.HasExited || !AttachConsole((uint)process.Id)) return;
            SetConsoleCtrlHandler(ignoreCtrlC, true);
            GenerateConsoleCtrlEvent(0, 0);
            Thread.Sleep(200);
            FreeConsole();
            SetConsoleCtrlHandler(ignoreCtrlC, false);
        }
    }

    // Si le lanceur plante, Windows ferme aussi tout ce qu'il a lancé
    static IntPtr CreateKillOnCloseJob()
    {
        var handle = CreateJobObject(IntPtr.Zero, null);
        var limits = new ExtendedLimits();
        limits.Basic.LimitFlags = 0x2000;
        SetInformationJobObject(handle, 9, ref limits, (uint)Marshal.SizeOf(typeof(ExtendedLimits)));
        return handle;
    }

    delegate bool ConsoleHandler(uint type);

    [StructLayout(LayoutKind.Sequential)]
    struct BasicLimits
    {
        public long PerProcessUserTimeLimit, PerJobUserTimeLimit;
        public uint LimitFlags;
        public UIntPtr MinimumWorkingSetSize, MaximumWorkingSetSize;
        public uint ActiveProcessLimit;
        public UIntPtr Affinity;
        public uint PriorityClass, SchedulingClass;
    }

    [StructLayout(LayoutKind.Sequential)]
    struct ExtendedLimits
    {
        public BasicLimits Basic;
        public ulong ReadOperations, WriteOperations, OtherOperations, ReadBytes, WriteBytes, OtherBytes;
        public UIntPtr ProcessMemoryLimit, JobMemoryLimit, PeakProcessMemoryUsed, PeakJobMemoryUsed;
    }

    [DllImport("kernel32.dll", CharSet = CharSet.Unicode)] static extern IntPtr CreateJobObject(IntPtr security, string name);
    [DllImport("kernel32.dll")] static extern bool SetInformationJobObject(IntPtr job, int type, ref ExtendedLimits info, uint length);
    [DllImport("kernel32.dll")] static extern bool AssignProcessToJobObject(IntPtr job, IntPtr process);
    [DllImport("kernel32.dll")] static extern bool AttachConsole(uint processId);
    [DllImport("kernel32.dll")] static extern bool FreeConsole();
    [DllImport("kernel32.dll")] static extern bool GenerateConsoleCtrlEvent(uint type, uint group);
    [DllImport("kernel32.dll")] static extern bool SetConsoleCtrlHandler(ConsoleHandler handler, bool add);
}
