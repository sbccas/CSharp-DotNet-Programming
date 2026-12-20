// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using SearchRecords;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        foreach (string text in new[] { "sha", "a", "%", "", "zzz" })
        {
            Kit.Set("txtName", text);
            Kit.Click("btnSearch");
            DataTable table = (DataTable)Kit.Find<DataGridView>("dgvResult").DataSource!;
            Kit.Print($"'{text}'", Kit.Text("lblCount") + " " + string.Join(", ", table.Rows.Cast<DataRow>().Select(r => r["FullName"])));
        }
    });
}
