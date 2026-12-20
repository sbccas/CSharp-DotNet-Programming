// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using ConnectionObjectDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        Kit.Click("btnOpen");
        Kit.Print("Status", Kit.Text("lblState"));
        Kit.Click("btnOpen");
        Kit.Print("Status", Kit.Text("lblState"));
        Kit.Click("btnClose");
        Kit.Click("btnClose");
        Kit.Print("Status", Kit.Text("lblState"));
        Kit.Click("btnWrong");
        Kit.Print("Status", Kit.Text("lblState"));
        foreach (object item in Kit.Find<ListBox>("lstEvents").Items) { Kit.Print(item.ToString()!); }
    });
}
