// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using CertificateNameStyler;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        Button choose = (Button)Kit.Find("btnFont");
        Kit.Print("Start", Kit.Text("lblFont"));
        Kit.DialogInfo box = Kit.Dialog(() => choose.PerformClick(), DialogResult.Cancel);
        Kit.Print("After Cancel", Kit.Text("lblFont"));
        form.Apply(new Font("Arial", 14, FontStyle.Italic));
        Kit.Print("Chosen", Kit.Text("lblFont"));
        Kit.Click("btnReset");
        Kit.Print("Reset", Kit.Text("lblFont"));
    });
}
