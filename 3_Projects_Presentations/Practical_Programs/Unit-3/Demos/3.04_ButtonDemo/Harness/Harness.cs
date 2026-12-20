// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using ButtonDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Button subtract = Kit.Find<Button>("btnSubtract");
        Kit.Print("At start", Kit.Text("lblCount") + ", Subtract enabled: " + subtract.Enabled);
        Kit.Click("btnSubtract");
        Kit.Print("Clicking a disabled button", Kit.Text("lblCount"));
        Kit.Click("btnAdd");
        Kit.Click("btnAdd");
        Kit.Print("After Add twice", Kit.Text("lblCount") + ", Subtract enabled: " + subtract.Enabled);
        Kit.Click("btnSubtract");
        Kit.Print("After Subtract", Kit.Text("lblCount"));
        Kit.Click("btnReset");
        Kit.Print("After Reset", Kit.Text("lblCount") + ", Subtract enabled: " + subtract.Enabled);
    });
}
