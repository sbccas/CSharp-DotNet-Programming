// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using RecentItemsMenuBuiltAtRunTime;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        ToolStripMenuItem menu = (ToolStripMenuItem)Kit.Item("mnuRecent");
        string Items() => string.Join(", ", menu.DropDownItems.Cast<ToolStripItem>().Select(i => i.Text));
        Kit.Print("Enabled at start", menu.Enabled);
        foreach (string topic in new[] { "Arrays", "Classes", "Events", "Arrays", "Menus" })
        {
            Kit.Set("txtTopic", topic);
            Kit.Click("btnAdd");
            Kit.Print("Recent", Items());
        }
        menu.DropDownItems[2].PerformClick();
        Kit.Print("Chosen", Kit.Text("txtTopic"));
    });
}
