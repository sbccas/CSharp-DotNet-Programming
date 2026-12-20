// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using AdoNetArchitectureDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        ListBox list = Kit.Find<ListBox>("lstOutput");
        Kit.Click("btnConnected");
        Kit.Print("First row", list.Items[0]);
        Kit.Print("Status", Kit.Text("lblState"));
        Kit.Click("btnDisconnected");
        Kit.Print("Last row", list.Items[list.Items.Count - 1]);
        Kit.Print("Status", Kit.Text("lblState"));
    });
}
