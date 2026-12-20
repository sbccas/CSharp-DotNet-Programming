// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using ContactListWithSplitView;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        ListBox list = Kit.Find<ListBox>("lstContacts");
        list.SelectedIndex = 1;
        Kit.Print("Details", Kit.Text("lblDetails").Replace("\n", " | "));
        list.SelectedIndex = 2;
        Kit.Print("Details", Kit.Text("lblDetails").Replace("\n", " | "));
        SplitContainer split = Kit.Find<SplitContainer>("split");
        split.SplitterDistance = 10;
        Kit.Print("Smallest list width", split.SplitterDistance);
    });
}
