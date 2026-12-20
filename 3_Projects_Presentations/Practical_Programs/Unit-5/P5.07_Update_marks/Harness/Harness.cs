// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using UpdateRecord;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        void Update(string roll, string marks)
        {
            Kit.Set("txtRoll", roll);
            Kit.Set("txtMarks", marks);
            Kit.Click("btnUpdate");
            Kit.Print($"{roll} <- '{marks}'", $"{Kit.Text("lblStatus")} Stored: {DbKit.Scalar("SELECT Marks FROM dbo.Student WHERE RollNo = 102")}");
        }
        Update("102", "72");
        Update("102", "150");
        Update("999", "50");
        Update("102", "");
    });
}
