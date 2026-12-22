// KhucXa-Setup.exe: installs Khúc Xạ into Claude Code from the files it carries.
// Needs no git, no network and no administrator rights. Written for the .NET Framework 4 every Windows 10 and 11 has.
//   KhucXa-Setup.exe                            the window
//   KhucXa-Setup.exe --install   [--quiet]      0 done, 1 failed, 2 no Claude Code on this computer
//   KhucXa-Setup.exe --uninstall [--quiet]
//   KhucXa-Setup.exe --status    [--quiet]      0 installed, 1 not
// KHUC_XA_CLAUDE names the claude program to use, KHUC_XA_HOME the folder the mod is kept in.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Globalization;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using System.Windows.Forms;

[assembly: AssemblyTitle("Khúc Xạ Setup")]
[assembly: AssemblyProduct("Khúc Xạ")]

namespace KhucXa
{
    /// <summary>A failure whose message is written for the person.</summary>
    class SetupException : Exception
    {
        public readonly int Code;
        public SetupException(int code, string message) : base(message) { Code = code; }
    }

    static class Words
    {
        public static bool Vi = CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "vi"
            || CultureInfo.CurrentCulture.TwoLetterISOLanguageName == "vi";
        public static string Say(string vi, string en) { return Vi ? vi : en; }
    }

    static class Setup
    {
        const string Id = "khuc-xa@khuc-xa";
        static readonly string Home = Environment.GetEnvironmentVariable("KHUC_XA_HOME")
            ?? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "KhucXa");
        static readonly string App = Path.Combine(Home, "app"), Old = App + ".old";

        public static void Install()
        {
            var claude = FindClaude();
            if (Directory.Exists(App) && !IsOurs())
                throw new SetupException(1, Words.Say(App + " có sẵn file khác, nên mình không ghi đè.",
                    App + " already holds other files, so nothing was changed."));

            var fresh = App + ".new";
            Discard(fresh);
            Discard(Old);
            Directory.CreateDirectory(fresh);
            using (var payload = Assembly.GetExecutingAssembly().GetManifestResourceStream("payload.zip"))
            using (var zip = new ZipArchive(payload)) zip.ExtractToDirectory(fresh);
            SetAside();
            try { Directory.Move(fresh, App); }
            catch (IOException)
            {
                if (Directory.Exists(Old)) Directory.Move(Old, App);
                throw;
            }
            Discard(Old);

            var add = "plugin install khuc-xa --marketplace \"" + App + "\" -y --json";
            var said = Run(claude, add);
            if (said.Contains("name_taken"))
            {
                // Installed before by another road, such as from GitHub: that one makes way.
                Run(claude, "plugin marketplace remove khuc-xa");
                said = Run(claude, add);
            }
            // Files at the same place are read as they are. This only brings the version Claude Code shows up to date.
            Run(claude, "plugin update " + Id);

            if (!IsListed(claude))
            {
                try { RemoveApp(); } catch (SetupException) { /* What stopped the install matters more. */ }
                var why = Regex.Match(said, "\"message\":\"((?:[^\"\\\\]|\\\\.)*)\"");
                var reason = why.Success ? Regex.Replace(why.Groups[1].Value, @"\\(.)", "$1") : Tail(said);
                throw new SetupException(1, Words.Say("Claude Code không cài được: ", "Claude Code could not install it: ") + reason + "\n\n"
                    + Words.Say("Nếu Claude đã cũ, hãy cập nhật rồi thử lại.", "If your Claude is an old version, update it and try again."));
            }
        }

        public static void Uninstall()
        {
            var claude = FindClaude();
            if (IsListed(claude) || IsOurs()) Run(claude, "plugin marketplace remove khuc-xa");
            if (IsListed(claude))
                throw new SetupException(1, Words.Say("Claude Code chưa gỡ được Khúc Xạ.", "Claude Code could not remove Khúc Xạ."));
            RemoveApp();
        }

        public static bool IsInstalled() { return IsListed(FindClaude()); }

        static bool IsListed(string claude) { return Run(claude, "plugin list --json").Contains("\"" + Id + "\""); }

        static bool IsOurs()
        {
            var file = Path.Combine(App, ".claude-plugin", "marketplace.json");
            return File.Exists(file) && File.ReadAllText(file).Contains("\"name\": \"khuc-xa\"");
        }

        static void RemoveApp()
        {
            Discard(App + ".new");
            Discard(Old);
            if (IsOurs()) SetAside();
            Discard(Old);
            if (Directory.Exists(Home) && !Directory.EnumerateFileSystemEntries(Home).Any()) Directory.Delete(Home);
        }

        /// <summary>
        /// Renames the copy in place, before it is deleted. Windows refuses that whole while any file in it is
        /// open, so a copy is never left half deleted.
        /// </summary>
        static void SetAside()
        {
            if (!Directory.Exists(App)) return;
            try { Directory.Move(App, Old); }
            catch (Exception error)
            {
                if (!(error is IOException || error is UnauthorizedAccessException)) throw;
                throw new SetupException(1, Words.Say(
                    "Có chương trình đang mở file trong " + App + ".\n\nHãy đóng nó rồi thử lại. Chưa có gì bị thay đổi ở đó.",
                    "Another program has a file open in " + App + ".\n\nClose it, then try again. Nothing there was changed."));
            }
        }

        /// <summary>Deletes a folder this installer made. What cannot go now goes at the next run.</summary>
        static void Discard(string folder)
        {
            try { if (Directory.Exists(folder)) Directory.Delete(folder, true); }
            catch (IOException) { }
            catch (UnauthorizedAccessException) { }
        }

        /// <summary>The newest Claude Code here: the desktop app brings its own, beside any in the terminal.</summary>
        static string FindClaude()
        {
            var best = Candidates().Where(File.Exists).Distinct(StringComparer.OrdinalIgnoreCase)
                .Select(path => new { path, version = VersionOf(path) })
                .Where(one => one.version != null).OrderByDescending(one => one.version).FirstOrDefault();
            if (best == null)
                throw new SetupException(2, Words.Say(
                    "Không tìm thấy Claude Code trên máy này.\n\nHãy cài app Claude, mở tab Code một lần, rồi chạy lại.",
                    "Claude Code was not found on this computer.\n\nInstall the Claude app, open its Code tab once, then run this again."));
            return best.path;
        }

        static IEnumerable<string> Candidates()
        {
            var forced = Environment.GetEnvironmentVariable("KHUC_XA_CLAUDE");
            if (!string.IsNullOrEmpty(forced)) return new[] { forced };

            var found = new List<string>();
            foreach (var folder in (Environment.GetEnvironmentVariable("PATH") ?? "").Split(';'))
            {
                var at = folder.Trim().Trim('"');
                if (at.Length == 0 || at.IndexOfAny(Path.GetInvalidPathChars()) >= 0) continue;
                found.Add(Path.Combine(at, "claude.exe"));
                found.Add(Path.Combine(at, "claude.cmd"));
            }
            var user = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
            var roaming = Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData);
            var local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
            found.Add(Path.Combine(user, @".local\bin\claude.exe"));
            found.Add(Path.Combine(roaming, @"npm\claude.cmd"));

            // The desktop app keeps one folder for each version, and where depends on how the app was installed.
            var homes = new List<string> { Path.Combine(roaming, "Claude"), Path.Combine(local, "Claude") };
            homes.AddRange(Folders(Path.Combine(local, "Packages"), "Claude_*").Select(p => Path.Combine(p, @"LocalCache\Roaming\Claude")));
            homes.AddRange(Folders(Path.Combine(local, "Claude-Data"), "*"));
            foreach (var version in homes.SelectMany(home => Folders(Path.Combine(home, "claude-code"), "*")))
            {
                found.Add(Path.Combine(version, "claude.exe"));
                found.AddRange(Folders(version, "*").Select(build => Path.Combine(build, "claude.exe")));
            }
            return found;
        }

        static IEnumerable<string> Folders(string at, string pattern)
        {
            try { return Directory.Exists(at) ? Directory.GetDirectories(at, pattern) : new string[0]; }
            catch (UnauthorizedAccessException) { return new string[0]; }
            catch (IOException) { return new string[0]; }
        }

        static Version VersionOf(string path)
        {
            try
            {
                var match = Regex.Match(Run(path, "--version"), @"^\s*(\d+\.\d+\.\d+)", RegexOptions.Multiline);
                return match.Success ? new Version(match.Groups[1].Value) : null;
            }
            catch (System.ComponentModel.Win32Exception) { return null; }
            catch (SetupException) { return null; }
        }

        static string Run(string claude, string arguments)
        {
            var isScript = claude.EndsWith(".cmd", StringComparison.OrdinalIgnoreCase);
            var info = new ProcessStartInfo
            {
                FileName = isScript ? Path.Combine(Environment.SystemDirectory, "cmd.exe") : claude,
                Arguments = isScript ? "/d /s /c \"\"" + claude + "\" " + arguments + "\"" : arguments,
                WorkingDirectory = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile),
                UseShellExecute = false,
                CreateNoWindow = true,
                RedirectStandardInput = true,
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                StandardOutputEncoding = Encoding.UTF8,
                StandardErrorEncoding = Encoding.UTF8
            };
            using (var process = Process.Start(info))
            {
                process.StandardInput.Close();
                var output = process.StandardOutput.ReadToEndAsync();
                var errors = process.StandardError.ReadToEndAsync();
                if (!process.WaitForExit(120000))
                {
                    try { process.Kill(); } catch (InvalidOperationException) { }
                    throw new SetupException(1, Words.Say("Claude Code không trả lời. Hãy thử lại.", "Claude Code did not answer. Try again."));
                }
                Task.WaitAll(new Task[] { output, errors }, 5000);
                return (output.IsCompleted ? output.Result : "") + "\n" + (errors.IsCompleted ? errors.Result : "");
            }
        }

        static string Tail(string text)
        {
            text = text.Trim();
            return text.Length <= 600 ? text : "…" + text.Substring(text.Length - 600);
        }
    }

    class SetupWindow : Form
    {
        readonly Label status = new Label();
        readonly Button install = new Button(), uninstall = new Button();
        bool isBusy;

        public SetupWindow()
        {
            Text = "Khúc Xạ";
            Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
            Font = new Font("Segoe UI", 10F);
            BackColor = ColorTranslator.FromHtml("#0c0e13");
            ForeColor = ColorTranslator.FromHtml("#eef3fb");
            AutoScaleMode = AutoScaleMode.Dpi;
            AutoScaleDimensions = new SizeF(96F, 96F);
            FormBorderStyle = FormBorderStyle.FixedSingle;
            MaximizeBox = false;
            StartPosition = FormStartPosition.CenterScreen;
            ClientSize = new Size(720, 330);

            using (var stream = Assembly.GetExecutingAssembly().GetManifestResourceStream("covers.png"))
                Controls.Add(new PictureBox { Image = new Bitmap(stream), SizeMode = PictureBoxSizeMode.Zoom, Bounds = new Rectangle(12, 12, 696, 106) });
            Controls.Add(new Label { Text = "Khúc Xạ", Font = new Font("Segoe UI Semibold", 18F), Bounds = new Rectangle(24, 128, 660, 38) });
            status.Bounds = new Rectangle(26, 170, 668, 78);
            status.ForeColor = ColorTranslator.FromHtml("#c0cada");
            Controls.Add(status);

            Style(install, Words.Say("Cài đặt", "Install"), new Rectangle(26, 262, 200, 44), "#2f6fd6", "#ffffff");
            Style(uninstall, Words.Say("Gỡ khỏi máy", "Uninstall"), new Rectangle(238, 262, 160, 44), "#1b202a", "#c0cada");
            install.Click += (s, e) => Work(Setup.Install, Words.Say("Đang cài…", "Installing…"), Words.Say(
                "Xong. Mở một phiên mới trong app Claude, rồi gõ /khuc-xa để đổi theme.",
                "Done. Open a new session in the Claude app, then type /khuc-xa to change themes."));
            uninstall.Click += (s, e) => Work(Setup.Uninstall, Words.Say("Đang gỡ…", "Uninstalling…"), Words.Say(
                "Đã gỡ. Phiên mở sau sẽ về giao diện gốc của app.",
                "Gone. The next session you open has the app's own look."));
            uninstall.Visible = false;
            AcceptButton = install;
            Shown += (s, e) => Look();
            // Stopping halfway would leave the mod's files with nothing that knows of them.
            FormClosing += (s, e) => { if (isBusy && e.CloseReason == CloseReason.UserClosing) e.Cancel = true; };
        }

        void Style(Button button, string text, Rectangle at, string back, string fore)
        {
            button.Text = text;
            button.Bounds = at;
            button.FlatStyle = FlatStyle.Flat;
            button.FlatAppearance.BorderSize = 0;
            button.BackColor = ColorTranslator.FromHtml(back);
            button.ForeColor = ColorTranslator.FromHtml(fore);
            Controls.Add(button);
        }

        void SetBusy(bool busy)
        {
            isBusy = busy;
            install.Enabled = uninstall.Enabled = !busy;
            UseWaitCursor = busy;
        }

        async void Look()
        {
            SetBusy(true);
            status.Text = Words.Say("Đang tìm Claude Code trên máy…", "Looking for Claude Code…");
            try
            {
                var isInstalled = await Task.Run(() => Setup.IsInstalled());
                uninstall.Visible = isInstalled;
                if (isInstalled) install.Text = Words.Say("Cài lại / cập nhật", "Reinstall / update");
                status.Text = isInstalled
                    ? Words.Say("Khúc Xạ đang được cài trên máy này.", "Khúc Xạ is installed on this computer.")
                    : Words.Say("Ba theme có nền ánh sáng trôi chậm, panel chọn theme và dòng hạn mức cho Claude Code.",
                        "Three themes with slow moving light, a theme panel and a usage row for Claude Code.");
            }
            catch (Exception error) { status.Text = error.Message; }
            SetBusy(false);
        }

        async void Work(Action action, string during, string after)
        {
            SetBusy(true);
            status.Text = during;
            try
            {
                await Task.Run(action);
                status.Text = after;
                uninstall.Visible = action == (Action)Setup.Install;
            }
            catch (Exception error) { status.Text = error.Message; }
            SetBusy(false);
        }
    }

    static class Program
    {
        [STAThread]
        static int Main(string[] args)
        {
            var isQuiet = args.Contains("--quiet");
            Action<string, bool> tell = (text, isError) =>
            {
                if (!isQuiet) MessageBox.Show(text, "Khúc Xạ", MessageBoxButtons.OK, isError ? MessageBoxIcon.Warning : MessageBoxIcon.Information);
            };
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            try
            {
                switch (args.FirstOrDefault(arg => arg != "--quiet"))
                {
                    case null: Application.Run(new SetupWindow()); return 0;
                    case "--install": Setup.Install(); tell(Words.Say("Đã cài Khúc Xạ.", "Khúc Xạ is installed."), false); return 0;
                    case "--uninstall": Setup.Uninstall(); tell(Words.Say("Đã gỡ Khúc Xạ.", "Khúc Xạ is gone."), false); return 0;
                    case "--status":
                        var isInstalled = Setup.IsInstalled();
                        tell(isInstalled ? Words.Say("Khúc Xạ đang được cài.", "Khúc Xạ is installed.") : Words.Say("Khúc Xạ chưa được cài.", "Khúc Xạ is not installed."), false);
                        return isInstalled ? 0 : 1;
                    default: tell("--install | --uninstall | --status  [--quiet]", true); return 1;
                }
            }
            catch (SetupException error) { tell(error.Message, true); return error.Code; }
            catch (Exception error) { tell(error.Message, true); return 1; }
        }
    }
}
