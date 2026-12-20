// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using GroupBoxPanelDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Kit.Print("Start", Kit.Text("lblSummary"));
        Kit.Find<RadioButton>("radBsc").Checked = true;
        Kit.Find<RadioButton>("radNoon").Checked = true;
        Kit.Print("After two choices", Kit.Text("lblSummary"));
        Kit.Print("BCA still checked", Kit.Find<RadioButton>("radBca").Checked);
        Kit.Print("Morning still checked", Kit.Find<RadioButton>("radMorning").Checked);
        Kit.Find<CheckBox>("chkShift").Checked = false;
        Kit.Print("Shift group off", Kit.Text("lblSummary"));
        Kit.Print("Noon button enabled", Kit.Find("radNoon").Enabled);
    });
}
