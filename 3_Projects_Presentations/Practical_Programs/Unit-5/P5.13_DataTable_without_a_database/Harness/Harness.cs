// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using DataTableWork;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        DataGridView grid = Kit.Find<DataGridView>("dgvMarks");
        string Names() => string.Join(", ", grid.Rows.Cast<DataGridViewRow>().Select(r => $"{r.Cells["Name"].Value} {r.Cells["Total"].Value}"));
        Kit.Print("Start", Kit.Text("lblSummary"));
        Kit.Click("btnAdd");
        Kit.Print("Added", Kit.Text("lblSummary"));
        Kit.Click("btnToppers");
        Kit.Print("Order", Names());
        Kit.Click("btnAdd");
        Kit.Print("Again", Kit.Text("lblSummary"));
    });
}
