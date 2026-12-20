// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using TimerDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        ProgressBar bar = Kit.Find<ProgressBar>("prgDone");
        Kit.Set("txtSeconds", "abc");
        Kit.Click("btnStart");
        Kit.Print("Invalid", Kit.Text("lblRemaining"));
        form.TickInterval = 50;   // faster than one second, so that the check is short
        Kit.Set("txtSeconds", "3");
        Kit.Click("btnStart");
        Kit.Print("Started", Kit.Text("lblRemaining") + ", progress " + bar.Value + " of " + bar.Maximum);
        Kit.WaitUntil(() => Kit.Text("lblRemaining") == "Time is up");
        Kit.Print("Finished", Kit.Text("lblRemaining") + ", progress " + bar.Value + " of " + bar.Maximum);
        Kit.Set("txtSeconds", "100");
        Kit.Click("btnStart");
        Kit.Click("btnStop");
        string stopped = Kit.Text("lblRemaining");
        Kit.Pump(200);
        Kit.Print("No ticks after Stop", stopped == Kit.Text("lblRemaining"));
    });
}
