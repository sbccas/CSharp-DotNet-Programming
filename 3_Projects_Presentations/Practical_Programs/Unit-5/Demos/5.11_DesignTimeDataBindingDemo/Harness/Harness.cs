// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using DesignTimeDataBindingDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        void Dump() => Kit.Print($"{Kit.Text("lblPosition")}: {Kit.Text("txtName")}");
        Dump();
        Kit.Click("btnNext");
        Kit.Click("btnNext");
        Dump();
        Kit.Click("btnPrevious");
        Dump();
        Kit.Print("Grid row", Kit.Find<DataGridView>("dgvStudents").CurrentRow!.Cells["colName"].Value);
    });
}
