// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using DeleteRecord;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        Kit.Set("txtRoll", "106");
        Kit.DialogInfo ask = Kit.Dialog(() => Kit.Click("btnDelete"), DialogResult.No);
        Kit.Print("Asked", ask.Message);
        Kit.Print("Answer No", $"{Kit.Text("lblStatus")} Rows: {DbKit.Scalar("SELECT COUNT(*) FROM dbo.Student")}");
        Kit.Dialog(() => Kit.Click("btnDelete"), DialogResult.Yes);
        Kit.Print("Answer Yes", $"{Kit.Text("lblStatus")} Rows: {DbKit.Scalar("SELECT COUNT(*) FROM dbo.Student")}");
        Kit.Click("btnDelete");
        Kit.Print("Again", Kit.Text("lblStatus"));
    });
}
