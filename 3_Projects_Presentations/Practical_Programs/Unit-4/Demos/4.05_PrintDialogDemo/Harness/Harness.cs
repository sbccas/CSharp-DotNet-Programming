// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using PrintDialogDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        Kit.Print("Pages for the short report", form.CountPages());
        Kit.Set("txtReport", string.Join("\r\n", Enumerable.Range(1, 100).Select(n => "Line " + n)));
        Kit.Print("More than one page for 100 lines", form.CountPages() > 1);
        Kit.Dialog(() => Kit.Click("btnPrint"), DialogResult.Cancel);
        Kit.Print("Status after Cancel", Kit.Text("lblStatus"));
    });
}
