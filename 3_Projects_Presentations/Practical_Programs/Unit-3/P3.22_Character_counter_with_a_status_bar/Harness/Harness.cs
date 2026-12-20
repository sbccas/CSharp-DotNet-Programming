// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using CharacterCounterWithAStatusBar;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Kit.Print("Start", Kit.Item("lblCount").Text + " | " + Kit.Item("lblState").Text);
        Kit.Set("txtText", "  Windows   Forms\r\nstatus bar ");
        Kit.Print("Typed", Kit.Item("lblCount").Text);
        Kit.Set("txtText", new string('x', 51));
        Kit.Print("Long", Kit.Item("lblCount").Text + " | " + Kit.Item("lblState").Text);
    });
}
