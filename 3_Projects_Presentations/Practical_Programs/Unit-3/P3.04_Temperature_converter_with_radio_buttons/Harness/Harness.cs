// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using TemperatureConverterWithRadioButtons;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Kit.Click("btnConvert");
        Kit.Print("Empty", Kit.Text("lblResult"));
        Kit.Set("txtValue", "100");
        Kit.Click("btnConvert");
        Kit.Print("100 C", Kit.Text("lblResult"));
        Kit.Find<RadioButton>("radToC").Checked = true;
        Kit.Print("100 F", Kit.Text("lblResult"));
    });
}
