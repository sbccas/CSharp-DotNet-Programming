// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using ListViewDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        ListView list = Kit.Find<ListView>("lvwStudents");
        Kit.Print("Columns and rows", list.Columns.Count + " and " + list.Items.Count);
        Kit.Click("btnRemove");
        Kit.Print("Nothing selected", Kit.Text("lblStatus"));
        list.Items[1].Selected = true;
        Kit.Print("Second row selected", Kit.Text("lblStatus"));
        Kit.Click("btnRemove");
        Kit.Print("Remove", Kit.Text("lblStatus"));
        Kit.Set("txtName", "Kiran");
        Kit.Set("txtMarks", "150");
        Kit.Click("btnAdd");
        Kit.Print("Marks 150", Kit.Text("lblStatus"));
        Kit.Set("txtMarks", "55");
        Kit.Click("btnAdd");
        Kit.Print("Marks 55", Kit.Text("lblStatus"));
        Kit.Print("Last row", string.Join(" | ", list.Items[list.Items.Count - 1].SubItems.Cast<ListViewItem.ListViewSubItem>().Select(s => s.Text)));
    });
}
