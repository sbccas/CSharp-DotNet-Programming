// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using ConcurrencyCheck;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        DataGridView grid = Kit.Find<DataGridView>("dgvStudents");
        Kit.Click("btnLoad");
        grid.Rows[0].Cells["City"].Value = "Valsad";
        Kit.Click("btnSave");
        Kit.Print(Kit.Text("lblStatus"));
        grid.Rows[1].Cells["City"].Value = "Rajkot";
        DbKit.Sql("UPDATE dbo.Student SET City = N'Vapi' WHERE StudentId = 2"); // another user saves first
        Kit.Click("btnSave");
        Kit.Print(Kit.Text("lblStatus"));
        Kit.Print("Stored city of student 2", DbKit.Scalar("SELECT City FROM dbo.Student WHERE StudentId = 2"));
    });
}
