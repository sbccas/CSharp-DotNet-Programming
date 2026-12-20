// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using CommandObjectDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        Kit.Click("btnScalar");
        Kit.Print("Result", Kit.Text("lblResult"));
        Kit.Click("btnReader");
        foreach (object item in Kit.Find<ListBox>("lstRows").Items) { Kit.Print("Row", item); }
        Kit.Click("btnNonQuery");
        Kit.Print("Result", Kit.Text("lblResult"));
        Kit.Print("Marks of roll 101 in the database", DbKit.Scalar("SELECT Marks FROM dbo.Student WHERE RollNo = 101"));
        Kit.Set("txtCity", "x' OR '1'='1");
        Kit.Click("btnScalar");
        Kit.Print("Result for quote text", Kit.Text("lblResult"));
    });
}
