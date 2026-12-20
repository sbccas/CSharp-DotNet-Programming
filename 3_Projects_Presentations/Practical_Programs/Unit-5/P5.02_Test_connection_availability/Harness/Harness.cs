// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using TestConnection;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        Kit.Click("btnTest");
        Kit.WaitUntil(() => Kit.Find("btnTest").Enabled, 40000);
        Kit.Print("Result", Kit.Text("lblResult"));
        Kit.Set("txtServer", @"(localdb)\NoSuchInstance_CS403");
        Kit.Click("btnTest");
        Kit.WaitUntil(() => Kit.Find("btnTest").Enabled, 40000);
        Kit.Print("Result", Kit.Text("lblResult"));
        Kit.Set("txtServer", "");
        Kit.Click("btnTest");
        Kit.Print("Result", Kit.Text("lblResult"));
    });
}
