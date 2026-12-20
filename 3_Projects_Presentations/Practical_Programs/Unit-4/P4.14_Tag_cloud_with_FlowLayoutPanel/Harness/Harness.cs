// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using TagCloudWithFlowLayoutPanel;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        foreach (string word in new[] { "forms", "Menus", "dialogs", "menus" })
        {
            Kit.Set("txtWord", word);
            Kit.Click("btnAdd");
        }
        Kit.Print("Count", Kit.Text("lblCount"));
        Control flow = Kit.Find("flow");
        Kit.Print("Words", string.Join(", ", flow.Controls.Cast<Control>().Select(c => c.Text)));
        Kit.Click("tag_menus");
        Kit.Print("After removing", string.Join(", ", flow.Controls.Cast<Control>().Select(c => c.Text)));
        Kit.Print("Count", Kit.Text("lblCount"));
    });
}
