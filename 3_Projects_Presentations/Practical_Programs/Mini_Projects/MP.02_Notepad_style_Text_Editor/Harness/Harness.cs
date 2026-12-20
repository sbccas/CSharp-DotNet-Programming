// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using NotepadStyleTextEditor;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        TextBox box = Kit.Find<TextBox>("txtText");
        string State() => $"{Kit.Form.Text} | {Kit.Item("lblMessage").Text} | {Kit.Item("lblCount").Text}";
        Kit.Print("Start", State());
        box.Text = "first line\r\nsecond";
        Kit.Print("Typed", State());
        string file = Path.Combine(Kit.Temp, "story.txt");
        form.SaveTo(file);
        Kit.Print("Saved", State());
        box.Text = "changed";
        ToolStripItem newItem = Kit.Item("mnuNew");
        Kit.DialogInfo ask = Kit.Dialog(() => newItem.PerformClick(), DialogResult.Cancel);
        Kit.Print("Asked", ask.Message);
        Kit.Print("After Cancel", State());
        Kit.Dialog(() => newItem.PerformClick(), DialogResult.Yes);
        Kit.Print("After Yes", State());
        Kit.Print("File now holds", File.ReadAllText(file));
        form.LoadFile(file);
        Kit.Print("Opened", State());
        // The Cut, Copy and Paste commands use the Windows clipboard, which belongs to the person at this computer.
        // They are therefore checked only on request (C403_CLIPBOARD_TESTS=1). Text on the clipboard is put back
        // afterwards; other clipboard content (pictures, files) cannot be restored reliably and would be lost.
        // The result goes to the error stream, so the recorded output is the same with and without this part.
        if (Environment.GetEnvironmentVariable("C403_CLIPBOARD_TESTS") == "1") { CheckClipboardCommands(box); }
        else { Console.Error.WriteLine("Clipboard commands: SKIPPED (set C403_CLIPBOARD_TESTS=1 to check them)."); }
        box.SelectAll();
        box.SelectedText = "";
        form.SaveTo(Path.Combine(Kit.Temp, "no-such-folder", "x.txt"));
        Kit.Print("Failed save", State());
        File.WriteAllText(Path.Combine(Kit.Temp, "big.txt"), new string('a', 1100000));
        form.LoadFile(Path.Combine(Kit.Temp, "big.txt"));
        Kit.Print("Big file", Kit.Item("lblMessage").Text);
        ToolStripItem exit = Kit.Item("mnuNew");
        Kit.Dialog(() => exit.PerformClick(), DialogResult.No);
        Kit.Print("After discarding", State());
    });

    private static void CheckClipboardCommands(TextBox box)
    {
        string? saved = Clipboard.ContainsText() ? Clipboard.GetText() : null;
        try
        {
            string original = box.Text;
            box.SelectAll();
            Kit.ClickItem("mnuCopy");
            box.Select(box.TextLength, 0);
            Kit.ClickItem("tsbPaste");
            if (box.Text != original + original) { throw new InvalidOperationException("Copy and Paste gave another text."); }
            box.SelectAll();
            Kit.ClickItem("tsbCut");
            if (box.TextLength != 0) { throw new InvalidOperationException("Cut left text behind."); }
            Console.Error.WriteLine("Clipboard commands: PASS");
        }
        finally
        {
            if (saved is { Length: > 0 }) { Clipboard.SetText(saved); }
            else { Clipboard.Clear(); }
        }
    }
}
