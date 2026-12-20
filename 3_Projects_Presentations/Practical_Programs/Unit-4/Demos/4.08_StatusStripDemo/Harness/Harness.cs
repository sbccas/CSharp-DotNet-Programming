// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using StatusStripDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Kit.Print("Start", Kit.Item("lblMessage").Text + " | " + Kit.Item("lblCount").Text);
        Kit.Set("txtNote", "Status\r\nstrip");
        Kit.Print("After typing", Kit.Item("lblMessage").Text + " | " + Kit.Item("lblCount").Text);
        Kit.Print("Progress", ((ToolStripProgressBar)Kit.Item("prgLength")).Value);
        Kit.Set("txtNote", new string('a', 120));
        Kit.Print("Long text", Kit.Item("lblMessage").Text + " | " + Kit.Item("lblCount").Text);
        Kit.Print("Progress", ((ToolStripProgressBar)Kit.Item("prgLength")).Value);
    });
}
