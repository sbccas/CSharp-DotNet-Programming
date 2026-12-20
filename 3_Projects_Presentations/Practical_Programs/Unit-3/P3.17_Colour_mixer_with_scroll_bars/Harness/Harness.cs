// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using ColourMixerWithScrollBars;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Kit.Print("Start", Kit.Text("lblValue"));
        Kit.Find<HScrollBar>("hsbGreen").Value = 128;
        Kit.Find<HScrollBar>("hsbBlue").Value = 255;
        Kit.Print("Mixed", Kit.Text("lblValue"));
        Color colour = Kit.Find("pnlColour").BackColor;
        Kit.Print("Panel", $"{colour.R}, {colour.G}, {colour.B}");
    });
}
