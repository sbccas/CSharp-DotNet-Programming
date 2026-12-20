// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using PizzaOrderWithGroupBoxes;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Kit.Print("Start", Kit.Text("lblPrice"));
        Kit.Find<RadioButton>("radLarge").Checked = true;
        Kit.Find<RadioButton>("radCheese").Checked = true;
        Kit.Find<CheckBox>("chkCorn").Checked = true;
        Kit.Find<CheckBox>("chkPaneer").Checked = true;
        Kit.Print("Large order", Kit.Text("lblPrice"));
        Kit.Print("Small still checked", Kit.Find<RadioButton>("radSmall").Checked);
        Kit.Print("Thin still checked", Kit.Find<RadioButton>("radThin").Checked);
    });
}
