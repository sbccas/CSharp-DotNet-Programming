// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using GridFormatting;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        foreach (DataGridViewRow row in Kit.Find<DataGridView>("dgvResults").Rows)
        {
            Kit.Print($"{row.Cells["Roll no"].Value} {row.Cells["Name"].Value}: {row.Cells["Result"].Value}");
        }
        Kit.Print(Kit.Text("lblStatus"));
    });
}
