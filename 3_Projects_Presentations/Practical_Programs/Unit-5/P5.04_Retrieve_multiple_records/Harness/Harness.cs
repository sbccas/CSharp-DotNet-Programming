// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using MultipleRecords;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        NumericUpDown semester = Kit.Find<NumericUpDown>("nudSemester");
        foreach (int s in new[] { 4, 2, 1 })
        {
            semester.Value = s;
            Kit.Click("btnList");
            Kit.Print($"Semester {s}", string.Join(", ", Kit.Find<ListBox>("lstStudents").Items.Cast<object>()) + " | " + Kit.Text("lblCount"));
        }
    });
}
