// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using DatabaseReport;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        string file = Path.Combine(Kit.Temp, "report.txt");
        Kit.Print("Save first", form.SaveTo(file));
        Kit.Click("btnBuild");
        Console.Write(Kit.Text("txtReport").Replace("\r", ""));
        Kit.Print("Saved", form.SaveTo(file));
        Kit.Print("File lines", File.ReadAllLines(file).Length);
    });
}
