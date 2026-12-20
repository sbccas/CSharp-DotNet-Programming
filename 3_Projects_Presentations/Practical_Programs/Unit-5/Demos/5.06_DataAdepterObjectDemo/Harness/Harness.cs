// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using DataAdepterObjectDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        DataGridView grid = Kit.Find<DataGridView>("dgvStudents");
        Kit.Click("btnLoad");
        Kit.Print("Status", Kit.Text("lblStatus"));
        Kit.Click("btnSave");
        Kit.Print("Status", Kit.Text("lblStatus"));
        DataTable table = (DataTable)grid.DataSource!;
        grid.Rows[0].Cells["Marks"].Value = 80.0m;
        Kit.Print("In memory", table.Rows[0]["Marks"]);
        Kit.Print("In database before Save", DbKit.Scalar("SELECT Marks FROM dbo.Student WHERE RollNo = 101"));
        Kit.Click("btnSave");
        Kit.Print("Status", Kit.Text("lblStatus"));
        Kit.Print("In database after Save", DbKit.Scalar("SELECT Marks FROM dbo.Student WHERE RollNo = 101"));
        table.Rows[5].Delete();
        Kit.Click("btnSave");
        Kit.Print("Status", Kit.Text("lblStatus"));
        Kit.Print("Rows in database", DbKit.Scalar("SELECT COUNT(*) FROM dbo.Student"));
    });
}
