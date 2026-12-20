// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using MenuDrivenCalculator;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Kit.ClickItem("mnuAdd");
        Kit.Print("Empty", Kit.Text("lblResult"));
        Kit.Set("txtFirst", "21");
        Kit.Set("txtSecond", "4");
        foreach (string item in new[] { "mnuAdd", "mnuSubtract", "mnuMultiply", "mnuDivide" })
        {
            Kit.ClickItem(item);
            Kit.Print(item, Kit.Text("lblResult"));
        }
        Kit.Print("Shortcut of Divide", ((ToolStripMenuItem)Kit.Item("mnuDivide")).ShortcutKeys);
    });
}
