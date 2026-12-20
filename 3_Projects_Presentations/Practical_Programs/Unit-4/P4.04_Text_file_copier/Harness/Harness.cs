// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using TextFileCopier;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        Kit.Print("Convert enabled", Kit.Find("btnConvert").Enabled);
        string from = Path.Combine(Kit.Temp, "names.txt"), to = Path.Combine(Kit.Temp, "names-upper.txt");
        File.WriteAllText(from, "asha, ravi");
        form.UseSource(from);
        Kit.Print(Kit.Text("lblSource"), Kit.Find("btnConvert").Enabled);
        form.Convert(from);
        Kit.Print("Same file", Kit.Text("lblStatus"));
        form.Convert(to);
        Kit.Print("Status", Kit.Text("lblStatus"));
        Kit.Print("Copy", File.ReadAllText(to));
        Kit.Print("Original", File.ReadAllText(from));
    });
}
