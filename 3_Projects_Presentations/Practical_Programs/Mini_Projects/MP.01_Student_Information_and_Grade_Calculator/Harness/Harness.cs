// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using StudentInformationAndGradeCalculator;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        ListView list = Kit.Find<ListView>("lvwResults");
        void Fill(string roll, string name, params string[] scores)
        {
            Kit.Click("btnClear");
            Kit.Set("txtRoll", roll);
            Kit.Set("txtName", name);
            for (int i = 0; i < 3; i++) Kit.Set("txtMarks" + i, scores[i]);
            Kit.Click("btnAdd");
            Kit.Print($"Add {roll} {name}", Kit.Item("lblStatus").Text);
        }
        Fill("", "Asha", "70", "80", "90");
        Fill("1", "", "70", "80", "90");
        Fill("1", "Asha", "70", "101", "90");
        Fill("1", "Asha", "70", "80", "90");
        Fill("1", "Ravi", "50", "50", "50");
        Fill("2", "Ravi", "90", "34", "95");
        Fill("3", "Meera", "45", "45", "46");
        foreach (ListViewItem row in list.Items) Kit.Print("Row", string.Join(" | ", row.SubItems.Cast<ListViewItem.ListViewSubItem>().Select(s => s.Text)));
        Button reset = (Button)Kit.Find("btnReset");
        Kit.Dialog(() => reset.PerformClick(), DialogResult.No);
        Kit.Print("Rows after No", list.Items.Count);
        Kit.Dialog(() => reset.PerformClick(), DialogResult.Yes);
        Kit.Print("Rows after Yes", list.Items.Count);
    });
}
