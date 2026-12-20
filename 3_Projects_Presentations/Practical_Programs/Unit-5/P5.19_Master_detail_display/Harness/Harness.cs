// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using MasterDetail;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        DataGridView departments = Kit.Find<DataGridView>("dgvDepartments");
        DataGridView students = Kit.Find<DataGridView>("dgvStudents");
        for (int i = 0; i < departments.Rows.Count; i++)
        {
            departments.CurrentCell = departments.Rows[i].Cells[0];
            Application.DoEvents();
            Kit.Print((string)departments.Rows[i].Cells["DepartmentName"].Value, string.Join(", ", students.Rows.Cast<DataGridViewRow>().Select(r => r.Cells["FullName"].Value)));
        }
    });
}
