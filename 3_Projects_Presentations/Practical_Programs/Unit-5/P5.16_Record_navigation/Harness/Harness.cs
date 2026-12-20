// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using RecordNavigation;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        void Dump() => Kit.Print($"{Kit.Text("lblPosition")}: {Kit.Text("txtRoll")} {Kit.Text("txtName")}, {Kit.Text("txtCity")}");
        Dump();
        foreach (string button in new[] { "btnPrevious", "btnNext", "btnLast", "btnNext", "btnPrevious", "btnFirst" })
        {
            Kit.Click(button);
            Dump();
        }
    });
}
