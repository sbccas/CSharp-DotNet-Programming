// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using DownloadProgressSimulation;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        ProgressBar bar = Kit.Find<ProgressBar>("prgTask");
        Kit.Click("btnStart");
        Kit.WaitUntil(() => bar.Value >= 30);
        Kit.Click("btnPause");
        int paused = bar.Value;
        Kit.Pump(200);
        Kit.Print("Unchanged while paused", bar.Value == paused);
        Kit.Click("btnStart");
        Kit.WaitUntil(() => Kit.Text("lblPercent") == "Done");
        Kit.Print("Value", bar.Value);
        Kit.Click("btnReset");
        Kit.Print("After reset", Kit.Text("lblPercent"));
    });
}
