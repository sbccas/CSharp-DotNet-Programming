// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using OpenFileDialogDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        string sample = Path.Combine(Kit.Temp, "notes.txt");
        File.WriteAllText(sample, "Unit 4: dialogs");
        Kit.Print("Loaded sample", form.LoadFile(sample));
        Kit.Print("File label", Kit.Text("lblFile"));
        Kit.Print("Status", Kit.Text("lblStatus"));
        Kit.Print("Loaded a .exe name", form.LoadFile(Path.Combine(Kit.Temp, "tool.exe")));
        Kit.Print("Status", Kit.Text("lblStatus"));
        Kit.Print("Loaded a missing file", form.LoadFile(Path.Combine(Kit.Temp, "missing.txt")));
        Kit.Print("Status", Kit.Text("lblStatus"));
        Kit.DialogInfo info = Kit.Dialog(() => Kit.Click("btnOpen"), DialogResult.Cancel);
        Kit.Print("Dialog title", info.Title);
        Kit.Print("Status after Cancel", Kit.Text("lblStatus"));
        Kit.Print("Content kept", Kit.Text("txtContent"));
    });
}
