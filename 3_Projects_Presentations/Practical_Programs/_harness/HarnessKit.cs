// Shared support for the automated Windows Forms checks of Units 3 and 4. It is not part of any student program.
// A check shows the form invisibly, operates its controls (property changes, PerformClick and window messages)
// and prints what they display. It is automated programmatic interaction, not manual testing and not a
// mouse-and-keyboard UI automation tool.
using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;
using System.Text;
using System.Windows.Forms;

internal static class Kit
{
    private static Form _form = null!;
    private static string? _outputFolder;

    /// <summary>Folder for temporary files of one check. Deleted when the check ends.</summary>
    public static string Temp { get; } = Path.Combine(Path.GetTempPath(), "winforms-check-" + Guid.NewGuid().ToString("N"));

    public static int Run(Func<Form> create, string[] args, Action steps)
    {
        ApplicationConfiguration.Initialize();
        Application.SetUnhandledExceptionMode(UnhandledExceptionMode.ThrowException);
        _outputFolder = args.Length > 0 ? args[0] : null;
        Directory.CreateDirectory(Temp);
        // Everything the program under test writes to "the temporary folder" goes inside this check's own folder,
        // so that it is removed with it and no file is left on the computer.
        Environment.SetEnvironmentVariable("TMP", Temp);
        Environment.SetEnvironmentVariable("TEMP", Temp);
        // A check that hangs (for example on an unexpected dialog) must fail, not wait for ever.
        using System.Threading.Timer watchdog = new System.Threading.Timer(_ =>
        {
            Console.WriteLine("Check failed: timed out.");
            DeleteTemp();
            Environment.Exit(3);
        }, null, 60000, System.Threading.Timeout.Infinite);

        int exitCode = 1;
        _form = create();
        _form.ShowInTaskbar = false;
        _form.Opacity = 0;
        _form.Shown += (sender, e) =>
        {
            _form.BeginInvoke(() =>
            {
                try
                {
                    if (_outputFolder != null)
                    {
                        WriteControlList();
                        Shot("form");
                    }
                    steps();
                    exitCode = 0;
                }
                catch (Exception ex)
                {
                    Console.WriteLine("Check failed: " + ex.GetType().Name + ": " + ex.Message);
                }
                _form.Close();
                Application.ExitThread();
            });
        };
        try { Application.Run(_form); }
        finally { DeleteTemp(); }
        return exitCode;
    }

    private static void DeleteTemp()
    {
        try
        {
            if (Directory.Exists(Temp)) { Directory.Delete(Temp, true); }
        }
        catch (Exception ex) when (ex is IOException || ex is UnauthorizedAccessException)
        {
            Console.Error.WriteLine("Temporary folder could not be removed: " + Path.GetFileName(Temp));
        }
    }

    public static Form Form => _form;
    public static void Print(string line) => Console.WriteLine(line);
    public static void Print(string label, object? value) => Console.WriteLine(label + ": " + value);

    public static T Find<T>(string name) where T : Control => (T)_form.Controls.Find(name, true).Single();
    public static Control Find(string name) => Find<Control>(name);
    public static string Text(string name) => Find(name).Text;
    public static void Set(string name, string text) => Find(name).Text = text;
    public static void Click(string name) => ((IButtonControl)Find(name)).PerformClick();

    /// <summary>A menu item or tool strip item, searched in every strip of the form.</summary>
    public static ToolStripItem Item(string name) => Strips(_form)
        .SelectMany(strip => Flatten(strip.Items))
        .Single(item => item.Name == name);

    public static void ClickItem(string name) => Item(name).PerformClick();

    private static IEnumerable<ToolStrip> Strips(Control parent)
    {
        foreach (Control child in parent.Controls)
        {
            if (child is ToolStrip strip) { yield return strip; }
            if (child.ContextMenuStrip != null) { yield return child.ContextMenuStrip; }
            foreach (ToolStrip inner in Strips(child)) { yield return inner; }
        }
        if (parent is Form && parent.ContextMenuStrip != null) { yield return parent.ContextMenuStrip; }
    }

    private static IEnumerable<ToolStripItem> Flatten(ToolStripItemCollection items)
    {
        foreach (ToolStripItem item in items)
        {
            yield return item;
            if (item is ToolStripDropDownItem drop)
            {
                foreach (ToolStripItem inner in Flatten(drop.DropDownItems)) { yield return inner; }
            }
        }
    }

    // ---- window messages: what a mouse or keyboard would send to a control ----
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] private static extern IntPtr SendMessage(IntPtr hWnd, int msg, IntPtr wParam, IntPtr lParam);
    [DllImport("user32.dll")] private static extern bool PostMessage(IntPtr hWnd, int msg, IntPtr wParam, IntPtr lParam);
    [DllImport("user32.dll")] private static extern IntPtr GetDlgItem(IntPtr hDlg, int id);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] private static extern int GetClassName(IntPtr hWnd, StringBuilder name, int max);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] private static extern int GetWindowText(IntPtr hWnd, StringBuilder text, int max);
    [DllImport("user32.dll")] private static extern bool IsWindowVisible(IntPtr hWnd);
    [DllImport("user32.dll")] private static extern bool PrintWindow(IntPtr hWnd, IntPtr hdc, uint flags);
    [DllImport("user32.dll")] private static extern bool GetWindowRect(IntPtr hWnd, out Rect rect);
    private delegate bool EnumProc(IntPtr hWnd, IntPtr lParam);
    [DllImport("user32.dll")] private static extern bool EnumThreadWindows(uint threadId, EnumProc proc, IntPtr lParam);
    [DllImport("user32.dll")] private static extern bool EnumChildWindows(IntPtr parent, EnumProc proc, IntPtr lParam);
    [DllImport("kernel32.dll")] private static extern uint GetCurrentThreadId();
    [StructLayout(LayoutKind.Sequential)] private struct Rect { public int Left, Top, Right, Bottom; }

    private const int WM_CLOSE = 0x10, WM_KEYDOWN = 0x100, WM_KEYUP = 0x101, WM_CHAR = 0x102, WM_COMMAND = 0x111,
        WM_MOUSEMOVE = 0x200, WM_LBUTTONDOWN = 0x201, WM_LBUTTONUP = 0x202;

    /// <summary>Left click at a point inside a control.</summary>
    public static void Mouse(Control control, int x, int y)
    {
        IntPtr point = (IntPtr)((y << 16) | (x & 0xFFFF));
        SendMessage(control.Handle, WM_MOUSEMOVE, IntPtr.Zero, point);
        SendMessage(control.Handle, WM_LBUTTONDOWN, (IntPtr)1, point);
        SendMessage(control.Handle, WM_LBUTTONUP, IntPtr.Zero, point);
        Application.DoEvents();
    }

    /// <summary>Type characters into a control (raises KeyPress).</summary>
    public static void Type(Control control, string characters)
    {
        foreach (char c in characters) { SendMessage(control.Handle, WM_CHAR, (IntPtr)c, IntPtr.Zero); }
        Application.DoEvents();
    }

    /// <summary>Press and release one key (raises KeyDown and KeyUp).</summary>
    public static void Key(Control control, Keys key)
    {
        SendMessage(control.Handle, WM_KEYDOWN, (IntPtr)(int)key, IntPtr.Zero);
        SendMessage(control.Handle, WM_KEYUP, (IntPtr)(int)key, IntPtr.Zero);
        Application.DoEvents();
    }

    /// <summary>Process messages until the condition is true (used for timers).</summary>
    public static void WaitUntil(Func<bool> condition, int milliseconds = 10000)
    {
        DateTime end = DateTime.UtcNow.AddMilliseconds(milliseconds);
        while (!condition())
        {
            if (DateTime.UtcNow > end) { throw new TimeoutException("The expected state did not appear."); }
            Application.DoEvents();
            System.Threading.Thread.Sleep(10);
        }
    }

    public static void Pump(int milliseconds)
    {
        DateTime end = DateTime.UtcNow.AddMilliseconds(milliseconds);
        while (DateTime.UtcNow < end)
        {
            Application.DoEvents();
            System.Threading.Thread.Sleep(10);
        }
    }

    // ---- dialogs ----
    public sealed record DialogInfo(string Title, string Message);

    /// <summary>
    /// Runs an action that opens one modal Windows dialog (MessageBox or a common dialog) and answers it with the
    /// given button. Cancel closes the dialog. With a shot name, a picture of the dialog is saved.
    /// </summary>
    public static DialogInfo Dialog(Action trigger, DialogResult answer = DialogResult.OK, string? shot = null)
    {
        DialogInfo? info = null;
        using System.Windows.Forms.Timer timer = new System.Windows.Forms.Timer { Interval = 150 };
        int ticks = 0;
        timer.Tick += (sender, e) =>
        {
            IntPtr dialog = FindDialog();
            if (dialog == IntPtr.Zero || ++ticks < 3) { return; }
            timer.Stop();
            info = new DialogInfo(WindowText(dialog), Message(dialog));
            if (shot != null) { ShotWindow(dialog, shot); }
            int id = (int)answer;
            if (GetDlgItem(dialog, id) == IntPtr.Zero && answer == DialogResult.OK) { id = 2; } // OK-only message box
            if (GetDlgItem(dialog, id) != IntPtr.Zero) { PostMessage(dialog, WM_COMMAND, (IntPtr)id, GetDlgItem(dialog, id)); }
            else { PostMessage(dialog, WM_CLOSE, IntPtr.Zero, IntPtr.Zero); }
        };
        timer.Start();
        trigger();
        timer.Stop();
        return info ?? throw new InvalidOperationException("No dialog appeared.");
    }

    /// <summary>Runs an action that shows a custom modal Form, and lets the check operate that form.</summary>
    public static void ModalForm(Action trigger, Action<Form> operate, string? shot = null)
    {
        bool handled = false;
        Exception? failure = null;
        using System.Windows.Forms.Timer timer = new System.Windows.Forms.Timer { Interval = 150 };
        timer.Tick += (sender, e) =>
        {
            Form? dialog = Application.OpenForms.Cast<Form>().LastOrDefault(f => f != _form && f.Modal);
            if (dialog == null) { return; }
            timer.Stop();
            handled = true;
            try
            {
                if (shot != null) { ShotControl(dialog, shot); }
                operate(dialog);
            }
            catch (Exception ex)
            {
                failure = ex;
                dialog.Close();
            }
        };
        timer.Start();
        trigger();
        timer.Stop();
        if (failure != null) { throw failure; }
        if (!handled) { throw new InvalidOperationException("No modal form appeared."); }
    }

    private static IntPtr FindDialog()
    {
        IntPtr found = IntPtr.Zero;
        EnumThreadWindows(GetCurrentThreadId(), (h, l) =>
        {
            StringBuilder name = new StringBuilder(64);
            GetClassName(h, name, 64);
            if (name.ToString() == "#32770" && IsWindowVisible(h)) { found = h; return false; }
            return true;
        }, IntPtr.Zero);
        return found;
    }

    private static string WindowText(IntPtr h)
    {
        StringBuilder text = new StringBuilder(1024);
        GetWindowText(h, text, 1024);
        return text.ToString();
    }

    private static string Message(IntPtr dialog)
    {
        List<string> parts = new List<string>();
        EnumChildWindows(dialog, (h, l) =>
        {
            StringBuilder name = new StringBuilder(64);
            GetClassName(h, name, 64);
            if (name.ToString() == "Static" && WindowText(h).Length > 0) { parts.Add(WindowText(h)); }
            return true;
        }, IntPtr.Zero);
        return string.Join(" ", parts).Replace("\r", "").Replace("\n", " / ");
    }

    // ---- pictures and the control list (only when an output folder is given) ----
    public static void Shot(string name)
    {
        if (_outputFolder == null) { return; }
        double opacity = _form.Opacity;
        _form.Opacity = 1;
        _form.Refresh();
        Application.DoEvents();
        ShotControl(_form, name);
        _form.Opacity = opacity;
    }

    private static void ShotControl(Control control, string name)
    {
        if (_outputFolder == null) { return; }
        using Bitmap picture = new Bitmap(control.Width, control.Height);
        control.DrawToBitmap(picture, new Rectangle(0, 0, control.Width, control.Height));
        picture.Save(Path.Combine(_outputFolder, name + ".png"), ImageFormat.Png);
    }

    private static void ShotWindow(IntPtr window, string name)
    {
        if (_outputFolder == null) { return; }
        Application.DoEvents();
        GetWindowRect(window, out Rect r);
        using Bitmap picture = new Bitmap(r.Right - r.Left, r.Bottom - r.Top);
        using (Graphics g = Graphics.FromImage(picture))
        {
            IntPtr hdc = g.GetHdc();
            PrintWindow(window, hdc, 0);
            g.ReleaseHdc(hdc);
        }
        picture.Save(Path.Combine(_outputFolder, name + ".png"), ImageFormat.Png);
    }

    private static void WriteControlList()
    {
        List<string> lines = new List<string> { Describe("(form)", _form) };
        Walk(_form, lines);
        File.WriteAllLines(Path.Combine(_outputFolder!, "controls.txt"), lines);
    }

    private static void Walk(Control parent, List<string> lines)
    {
        foreach (Control child in parent.Controls)
        {
            if (child.Name.Length > 0) { lines.Add(Describe(parent is Form ? "(form)" : parent.Name, child)); }
            if (child is ToolStrip strip)
            {
                foreach (ToolStripItem item in Flatten(strip.Items))
                {
                    if (item.Name is { Length: > 0 }) { lines.Add(item.Name + "\t" + item.GetType().Name + "\t" + (item.Text ?? "").Replace("&", "") + "\t" + child.Name); }
                }
            }
            else if (child is not UpDownBase) { Walk(child, lines); }
        }
    }

    private static string Describe(string parent, Control control)
    {
        string name = control is Form ? "(form)" : control.Name;
        string text = control is TextBoxBase box && box.Multiline ? "" : control.Text.Replace("\r", "").Replace("\n", " ");
        return name + "\t" + (control is Form ? "Form" : control.GetType().Name) + "\t" + text.Replace("&", "") + "\t" + (control is Form ? "" : parent);
    }
}
