// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using FontDialogDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        Kit.Print("Start", Kit.Text("lblFont"));
        Kit.DialogInfo info = Kit.Dialog(() => Kit.Click("btnFont"), DialogResult.Cancel, "dialog");
        Kit.Print("Dialog title", info.Title);
        Kit.Print("After Cancel", Kit.Text("lblFont"));
        form.ApplyFont(new Font("Arial", 16, FontStyle.Bold), Color.DarkBlue);
        Kit.Print("After applying a choice", Kit.Text("lblFont"));
        Kit.Print("Colour", Kit.Find("txtSample").ForeColor.Name);
    });
}
