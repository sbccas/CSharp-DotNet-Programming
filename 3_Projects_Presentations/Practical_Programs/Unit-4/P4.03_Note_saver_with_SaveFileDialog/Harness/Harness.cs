// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using NoteSaverWithSaveFileDialog;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        Button save = (Button)Kit.Find("btnSave");
        Kit.Click("btnSave");
        Kit.Print("Empty", Kit.Text("lblStatus"));
        Kit.Set("txtNote", "Submit the file on Friday.");
        Kit.Dialog(() => save.PerformClick(), DialogResult.Cancel);
        Kit.Print("Cancel", Kit.Text("lblStatus"));
        string path = Path.Combine(Kit.Temp, "note.txt");
        form.SaveNote(path);
        Kit.Print("Status", Kit.Text("lblStatus"));
        Kit.Print("Content", File.ReadAllText(path));
        form.SaveNote(Path.Combine(Kit.Temp, "no-such-folder", "note.txt"));
        Kit.Print("Bad folder", Kit.Text("lblStatus"));
    });
}
