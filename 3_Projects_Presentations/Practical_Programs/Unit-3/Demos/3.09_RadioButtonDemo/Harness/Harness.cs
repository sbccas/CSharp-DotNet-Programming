// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using RadioButtonDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Kit.Print("At start", Kit.Text("lblSummary"));
        Kit.Find<RadioButton>("radUPI").Checked = true;
        Kit.Print("UPI chosen", Kit.Text("lblSummary"));
        Kit.Find<RadioButton>("radLater").Checked = true;
        Kit.Print("Later chosen", Kit.Text("lblSummary"));
        Kit.Print("UPI still checked", Kit.Find<RadioButton>("radUPI").Checked);
        Kit.Find<RadioButton>("radCard").Checked = true;
        Kit.Print("Card chosen", Kit.Text("lblSummary"));
        Kit.Print("Cash checked", Kit.Find<RadioButton>("radCash").Checked);
    });
}
