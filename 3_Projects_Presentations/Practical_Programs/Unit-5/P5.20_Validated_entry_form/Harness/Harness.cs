// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using ValidatedEntry;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        void Save(string roll, string name, string marks)
        {
            Kit.Set("txtRoll", roll);
            Kit.Set("txtName", name);
            Kit.Set("txtMarks", marks);
            Kit.Click("btnSave");
            Kit.Print($"[{roll}|{name}|{marks}]", Kit.Text("lblStatus"));
        }
        Save("", "", "");
        Save("301", "Tara Vyas", "101");
        Save("301", "Tara Vyas", "88.5");
        Save("301", "Tara Vyas", "88.5");
        Kit.Print("Stored", DbKit.Rows("SELECT RollNo, FullName, Marks FROM dbo.Student WHERE RollNo = 301"));
    });
}
