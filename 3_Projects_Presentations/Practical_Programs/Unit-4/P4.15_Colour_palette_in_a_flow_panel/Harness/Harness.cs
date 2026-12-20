// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using ColourPaletteInAFlowPanel;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Kit.Click("swRoyalBlue");
        Kit.Print("Picked", Kit.Text("lblPicked"));
        Point second = Kit.Find("swDarkOrange").Location;
        Kit.Print("Second swatch to the right", second.X > Kit.Find("swCrimson").Left && second.Y == Kit.Find("swCrimson").Top);
        Kit.Find<CheckBox>("chkColumns").Checked = true;
        Kit.Pump(100);
        second = Kit.Find("swDarkOrange").Location;
        Kit.Print("Second swatch below", second.Y > Kit.Find("swCrimson").Top && second.X == Kit.Find("swCrimson").Left);
    });
}
