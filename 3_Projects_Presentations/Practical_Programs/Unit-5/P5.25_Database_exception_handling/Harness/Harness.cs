// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using ExceptionHandling;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        ComboBox cases = Kit.Find<ComboBox>("cboCase");
        for (int i = 0; i < cases.Items.Count; i++)
        {
            cases.SelectedIndex = i;
            Kit.Click("btnTry");
            Kit.Print(cases.Text, Kit.Text("lblStatus"));
        }
    });
}
