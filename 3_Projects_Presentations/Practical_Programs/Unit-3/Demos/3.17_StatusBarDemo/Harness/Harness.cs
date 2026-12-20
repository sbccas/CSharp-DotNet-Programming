// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using StatusBarDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Kit.Print("At start", Kit.Item("tslMessage").Text + ", " + Kit.Item("tslCount").Text);
        Kit.Set("txtNote", "Status bars inform the user.");
        Kit.Print("After typing", Kit.Item("tslMessage").Text + ", " + Kit.Item("tslCount").Text);
        StatusStrip strip = Kit.Find<StatusStrip>("stsMain");
        Kit.Print("Docked", strip.Dock);
    });
}
