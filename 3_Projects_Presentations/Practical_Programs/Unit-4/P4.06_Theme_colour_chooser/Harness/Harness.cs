// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using ThemeColourChooser;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        Button choose = (Button)Kit.Find("btnColour");
        Kit.Dialog(() => choose.PerformClick(), DialogResult.Cancel);
        Kit.Print("After Cancel", Kit.Text("lblSample"));
        foreach (Color colour in new[] { Color.Navy, Color.LightYellow })
        {
            form.Apply(colour);
            Kit.Print(Kit.Text("lblSample"), Kit.Find("lblSample").ForeColor.Name);
        }
    });
}
