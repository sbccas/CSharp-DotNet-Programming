// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using DataGridObjectDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        DataGridView grid = Kit.Find<DataGridView>("dgvStudents");
        Kit.Print("Rows", grid.Rows.Count);
        Kit.Print("Headers", string.Join(", ", grid.Columns.Cast<DataGridViewColumn>().Select(c => c.HeaderText)));
        Kit.Print("Fourth row marks shown", grid.Rows[3].Cells["Marks"].FormattedValue);
        grid.CurrentCell = grid.Rows[2].Cells[0];
        Kit.Print(Kit.Text("lblSelected"));
        grid.Sort(grid.Columns["Marks"]!, System.ComponentModel.ListSortDirection.Descending);
        Kit.Print("Top after sorting by marks", grid.Rows[0].Cells["FullName"].Value);
    });
}
