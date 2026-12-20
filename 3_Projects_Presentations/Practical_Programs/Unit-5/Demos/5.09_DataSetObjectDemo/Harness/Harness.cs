// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using DataSetObjectDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        void Dump()
        {
            foreach (object item in Kit.Find<ListBox>("lstOutput").Items) { Kit.Print(item.ToString()!); }
            Kit.Print("Status", Kit.Text("lblStatus"));
        }
        Kit.Click("btnLoad");
        Dump();
        Kit.Click("btnChange");
        Dump();
        Kit.Print("In database", DbKit.Scalar("SELECT Marks FROM dbo.Student WHERE RollNo = 101"));
        Kit.Click("btnUndo");
        Dump();
    });
}
