// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using FeePaymentModeWithRadioButtons;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Kit.Print("Reference shown for cash", Kit.Find("txtReference").Visible);
        Kit.Click("btnConfirm");
        Kit.Print("Result", Kit.Text("lblResult"));
        Kit.Find<RadioButton>("radCheque").Checked = true;
        Kit.Print("Caption", Kit.Text("lblReference"));
        Kit.Click("btnConfirm");
        Kit.Print("Result", Kit.Text("lblResult"));
        Kit.Set("txtReference", "004512");
        Kit.Click("btnConfirm");
        Kit.Print("Result", Kit.Text("lblResult"));
    });
}
