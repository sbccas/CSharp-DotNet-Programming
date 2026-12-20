// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using StoredProceduresDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        Kit.Click("btnByCity");
        Kit.Print("Status", Kit.Text("lblStatus"));
        foreach (DataGridViewRow row in Kit.Find<DataGridView>("dgvResult").Rows) { Kit.Print(row.Cells["RollNo"].Value + " " + row.Cells["FullName"].Value); }
        Kit.Click("btnCount");
        Kit.Print("Status", Kit.Text("lblStatus"));
        Kit.Find<NumericUpDown>("nudDepartment").Value = 7;
        Kit.Click("btnCount");
        Kit.Print("Status", Kit.Text("lblStatus"));
        Kit.Set("txtCity", "Nowhere");
        Kit.Click("btnByCity");
        Kit.Print("Status", Kit.Text("lblStatus"));
    });
}
