// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using BatchJobProgressInTheStatusBar;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Kit.Click("btnStart");
        Kit.Print("Button while working", Kit.Find("btnStart").Enabled);
        Kit.WaitUntil(() => Kit.Find("btnStart").Enabled);
        Kit.Print("Status", Kit.Item("lblState").Text);
        Kit.Print("Progress", ((ToolStripProgressBar)Kit.Item("prgJob")).Value);
    });
}
