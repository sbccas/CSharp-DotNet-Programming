// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using BatchInsert;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        void Import(params string[] lines)
        {
            Kit.Set("txtLines", string.Join("\r\n", lines));
            Kit.Click("btnImport");
            Kit.Print(string.Join(" ; ", lines), $"{Kit.Text("lblStatus")} Rows: {DbKit.Scalar("SELECT COUNT(*) FROM dbo.Student")}");
        }
        Import("401,Om Rana", "402,Isha Jain");
        Import("403,Dev Nair", "101,Repeat");
        Import("404,Mira Sen", "broken line");
    });
}
