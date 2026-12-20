// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using ContextMenuForATaskList;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        ListBox list = Kit.Find<ListBox>("lstTasks");
        list.SelectedIndex = 1;
        Kit.ClickItem("mnuDone");
        Kit.Print("Task", list.Items[1]);
        ToolStripItem delete = Kit.Item("mnuDelete");
        list.SelectedIndex = 0;
        Kit.Dialog(() => delete.PerformClick(), DialogResult.No);
        Kit.Print("Count after No", list.Items.Count);
        Kit.DialogInfo box = Kit.Dialog(() => delete.PerformClick(), DialogResult.Yes);
        Kit.Print("Asked", box.Message);
        Kit.Print("Left", string.Join(", ", list.Items.Cast<string>()));
    });
}
