// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using ColorDialogDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        Kit.DialogInfo info = Kit.Dialog(() => Kit.Click("btnColor"), DialogResult.OK, "dialog");
        // Windows words this title "Colour" or "Color" to suit its display language; the output uses one spelling.
        Kit.Print("Dialog title", info.Title.Replace("Colour", "Color"));
        Kit.Print("After OK without a new choice", Kit.Text("lblValue"));
        form.ApplyColor(Color.Navy);
        Kit.Print("Navy", Kit.Text("lblValue"));
        Kit.Print("Text colour on navy", Kit.Find("lblSample").ForeColor.Name);
        Kit.Dialog(() => Kit.Click("btnColor"), DialogResult.Cancel);
        Kit.Print("After Cancel", Kit.Text("lblValue"));
        form.ApplyColor(Color.LightYellow);
        Kit.Print("Text colour on light yellow", Kit.Find("lblSample").ForeColor.Name);
    });
}
