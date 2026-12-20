// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using ListBoxDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        ListBox list = Kit.Find<ListBox>("lstSubjects");
        Kit.Print("At start", Kit.Text("lblInfo"));
        Kit.Click("btnRemove");
        Kit.Print("Remove with no selection", Kit.Text("lblInfo"));
        list.SelectedIndex = 1;
        Kit.Print("Index 1 selected", Kit.Text("lblInfo"));
        Kit.Click("btnRemove");
        Kit.Print("After Remove", Kit.Text("lblInfo"));
        Kit.Set("txtSubject", "Networks");
        Kit.Click("btnAdd");
        Kit.Print("After Add", Kit.Text("lblInfo"));
        Kit.Set("txtSubject", "Networks");
        Kit.Click("btnAdd");
        Kit.Print("Duplicate", Kit.Text("lblInfo"));
        Kit.Print("Items", string.Join(", ", list.Items.Cast<string>()));
    });
}
