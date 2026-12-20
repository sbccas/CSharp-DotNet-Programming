// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using SingleRecord;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        foreach (string roll in new[] { "103", "105", "999", "abc" })
        {
            Kit.Set("txtRoll", roll);
            Kit.Click("btnShow");
            Kit.Print(roll, Kit.Text("lblRecord").Replace("\n", " / "));
        }
    });
}
