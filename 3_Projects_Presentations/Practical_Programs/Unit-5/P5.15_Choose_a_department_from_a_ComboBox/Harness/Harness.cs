// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using ComboBinding;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        ComboBox combo = Kit.Find<ComboBox>("cboDepartment");
        ListBox list = Kit.Find<ListBox>("lstStudents");
        for (int i = 0; i < combo.Items.Count; i++)
        {
            combo.SelectedIndex = i;
            Application.DoEvents();
            Kit.Print($"{combo.Text} (id {combo.SelectedValue})", string.Join(", ", list.Items.Cast<object>().Select(list.GetItemText)));
        }
    });
}
