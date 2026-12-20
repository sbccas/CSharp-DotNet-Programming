// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using SubjectListManager;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        ListBox list = Kit.Find<ListBox>("lstSubjects");
        foreach (string s in new[] { "C#.NET", "DBMS", " ", "Networks" })
        {
            Kit.Set("txtSubject", s);
            Kit.Click("btnAdd");
        }
        Kit.Print("Count", Kit.Text("lblCount"));
        Kit.Print("Remove enabled", Kit.Find("btnRemove").Enabled);
        list.SetSelected(0, true);
        list.SetSelected(2, true);
        Kit.Click("btnRemove");
        Kit.Print("Left", string.Join(", ", list.Items.Cast<string>()));
        Kit.Click("btnClear");
        Kit.Print("Count", Kit.Text("lblCount"));
    });
}
