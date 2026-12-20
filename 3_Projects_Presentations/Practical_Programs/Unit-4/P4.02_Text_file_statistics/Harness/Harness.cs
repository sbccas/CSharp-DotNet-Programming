// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using TextFileStatistics;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        Button open = (Button)Kit.Find("btnOpen");
        Kit.DialogInfo box = Kit.Dialog(() => open.PerformClick(), DialogResult.Cancel);
        Kit.Print("Dialog", box.Title);
        Kit.Print("After Cancel", Kit.Text("lblFile"));
        string path = Path.Combine(Kit.Temp, "sample.txt");
        File.WriteAllText(path, "C# forms\nread text files");
        form.Analyse(path);
        Kit.Print(Kit.Text("lblFile"), Kit.Text("lblStats"));
        form.Analyse(Path.Combine(Kit.Temp, "missing.txt"));
        Kit.Print("Missing", Kit.Text("lblFile"));
    });
}
