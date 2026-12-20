// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using SqlServerDataProviderDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        ListBox list = Kit.Find<ListBox>("lstInfo");
        Kit.Click("btnTypes");
        foreach (object item in list.Items) { Kit.Print(item.ToString()!); }
        list.Items.Clear();
        Kit.Click("btnDuplicate");
        Kit.Set("txtRoll", "201");
        Kit.Click("btnDuplicate");
        Kit.Set("txtRoll", "abc");
        Kit.Click("btnDuplicate");
        foreach (object item in list.Items) { Kit.Print(item.ToString()!); }
        Kit.Print("Rows in database", DbKit.Scalar("SELECT COUNT(*) FROM dbo.Student"));
    });
}
