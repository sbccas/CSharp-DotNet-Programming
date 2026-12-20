// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using SaveFileDialogDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        string target = Path.Combine(Kit.Temp, "note.txt");
        Kit.Print("Saved", form.SaveTo(target));
        Kit.Print("Status", Kit.Text("lblStatus"));
        Kit.Print("File content", File.ReadAllText(target));
        Kit.Print("Saved into a missing folder", form.SaveTo(Path.Combine(Kit.Temp, "none", "note.txt")));
        Kit.Print("Status", Kit.Text("lblStatus"));
        Kit.DialogInfo info = Kit.Dialog(() => Kit.Click("btnSave"), DialogResult.Cancel);
        Kit.Print("Dialog title", info.Title);
        Kit.Print("Status after Cancel", Kit.Text("lblStatus"));
        Kit.Set("txtNote", "");
        Kit.Click("btnSave");
        Kit.Print("Status with empty text", Kit.Text("lblStatus"));
    });
}
