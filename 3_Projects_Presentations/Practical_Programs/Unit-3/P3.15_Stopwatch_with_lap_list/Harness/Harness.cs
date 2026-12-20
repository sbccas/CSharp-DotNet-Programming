// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using StopwatchWithLapList;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        ListBox laps = Kit.Find<ListBox>("lstLaps");
        Kit.Print("Lap enabled before start", Kit.Find("btnLap").Enabled);
        Kit.Click("btnStartStop");
        Kit.WaitUntil(() => Kit.Text("lblTime") != "00:00.0");
        Kit.Click("btnLap");
        Kit.Click("btnLap");
        Kit.Click("btnStartStop");
        string stopped = Kit.Text("lblTime");
        Kit.Pump(300);
        Kit.Print("Stopped time holds", Kit.Text("lblTime") == stopped);
        Kit.Print("Laps", laps.Items.Count);
        Kit.Click("btnReset");
        Kit.Print("After reset", Kit.Text("lblTime") + ", laps " + laps.Items.Count);
    });
}
