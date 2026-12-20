// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using InsertRecord;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        void Insert(string roll, string name, string city)
        {
            Kit.Set("txtRoll", roll);
            Kit.Set("txtName", name);
            Kit.Set("txtCity", city);
            Kit.Click("btnInsert");
            Kit.Print($"Insert {roll}", Kit.Text("lblStatus"));
        }
        Insert("201", "Sara D'Souza", "");
        Insert("101", "Another", "Surat");
        Insert("202", "", "Surat");
        Insert("203", "x'); DROP TABLE dbo.Student; --", "Surat");
        Kit.Print("Saved rows", DbKit.Rows("SELECT RollNo, FullName, City FROM dbo.Student WHERE RollNo > 200 ORDER BY RollNo"));
    });
}
