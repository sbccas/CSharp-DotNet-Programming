// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using ProcedureInsert;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        void Add(string roll, string name)
        {
            Kit.Set("txtRoll", roll);
            Kit.Set("txtName", name);
            Kit.Click("btnAdd");
            Kit.Print($"{roll} {name}", Kit.Text("lblStatus"));
        }
        Add("501", "Yash Trivedi");
        Add("101", "Repeat");
        Kit.Print("Stored", DbKit.Rows("SELECT StudentId, RollNo, FullName FROM dbo.Student WHERE RollNo = 501"));
    });
}
