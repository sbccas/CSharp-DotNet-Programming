// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using AddAndCloseTabs;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        TabControl tabs = Kit.Find<TabControl>("tabs");
        string Pages() => string.Join(", ", tabs.TabPages.Cast<TabPage>().Select(p => p.Text));
        Kit.ClickItem("mnuClose");
        Kit.Print("Only tab", Pages());
        Kit.ClickItem("mnuNew");
        Kit.ClickItem("mnuNew");
        Kit.Print("Three", Pages());
        tabs.SelectedIndex = 1;
        Kit.ClickItem("mnuClose");
        Kit.Print("After closing the second", Pages());
        Kit.ClickItem("mnuNew");
        Kit.Print("Next number", Pages());
    });
}
