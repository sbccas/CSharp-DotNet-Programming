// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using AdapterEditing;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        DataTable table = (DataTable)Kit.Find<DataGridView>("dgvDepartments").DataSource!;
        Kit.Print(Kit.Text("lblStatus"));
        table.Rows.Add(4, "Science");
        table.Rows[2]["DepartmentName"] = "Commerce and Management";
        Kit.Click("btnSave");
        Kit.Print(Kit.Text("lblStatus"));
        table.Rows[0].Delete();
        Kit.Click("btnSave");
        Kit.Print(Kit.Text("lblStatus"));
        Kit.Print("In database", DbKit.Rows("SELECT DepartmentId, DepartmentName FROM dbo.Department ORDER BY DepartmentId"));
    });
}
