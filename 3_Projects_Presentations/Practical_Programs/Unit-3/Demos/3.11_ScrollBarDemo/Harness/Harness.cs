// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using ScrollBarDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        HScrollBar red = Kit.Find<HScrollBar>("hsbRed");
        Kit.Print("At start", Kit.Text("lblValue"));
        red.Value = 100;
        Kit.Print("Set by code", Kit.Text("lblValue"));
        Kit.Key(red, Keys.Right);
        Kit.Print("Right arrow key", Kit.Text("lblValue"));
        Kit.Key(red, Keys.End);
        Kit.Print("End key reaches", red.Value);
        try { red.Value = 300; }
        catch (ArgumentOutOfRangeException) { Kit.Print("Value 300 refused: ArgumentOutOfRangeException"); }
        Kit.Print("Panel red part", Kit.Find<Panel>("pnlColour").BackColor.R);
    });
}
