// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using FormEventOrderLog;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        ListBox list = Kit.Find<ListBox>("lstEvents");
        Kit.Click("btnClose");
        Kit.Print("Still open", !Kit.Form.IsDisposed);
        Kit.Print("Events", string.Join(", ", list.Items.Cast<string>()));
        Kit.Find<CheckBox>("chkUnsaved").Checked = false;
    });
}
