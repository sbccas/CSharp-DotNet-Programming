// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using OleDbDataProviderDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        form.DatabasePath = Path.Combine(Kit.Temp, "library.accdb");
        Kit.Click("btnCreate");
        Kit.Print("Status", Kit.Text("lblStatus"));
        Kit.Click("btnAdd");
        Kit.Set("txtTitle", "O'Brien's Guide to SQL");
        Kit.Click("btnAdd");
        foreach (object item in Kit.Find<ListBox>("lstBooks").Items) { Kit.Print("Book", item); }
        Kit.Set("txtTitle", "");
        Kit.Click("btnAdd");
        Kit.Print("Status", Kit.Text("lblStatus"));
        Kit.Click("btnCreate");
        Kit.Print("Status", Kit.Text("lblStatus"));
        System.Data.OleDb.OleDbConnection.ReleaseObjectPool();
    });
}
