// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using FilteredView;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        NumericUpDown minimum = Kit.Find<NumericUpDown>("nudMinimum");
        void Dump(string label) => Kit.Print(label, Kit.Text("lblCount"));
        Dump("All");
        Kit.Set("txtName", "sha");
        Dump("Name has sha");
        minimum.Value = 70;
        Dump("and marks 70+");
        Kit.Set("txtName", "");
        Dump("Marks 70+");
        Kit.Set("txtName", "O'[%");
        Dump("Special characters");
    });
}
