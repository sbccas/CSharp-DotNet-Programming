// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using DigitalClock;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        Kit.Print("Shows a time at start", Kit.Text("lblTime").Length == 8);
        form.Now = () => new DateTime(2026, 1, 1, 15, 5, 9);
        Kit.WaitUntil(() => Kit.Text("lblTime") == "15:05:09");
        Kit.Print("24 hour", Kit.Text("lblTime"));
        Kit.Find<CheckBox>("chk24").Checked = false;
        Kit.Print("12 hour", Kit.Text("lblTime"));
    });
}
