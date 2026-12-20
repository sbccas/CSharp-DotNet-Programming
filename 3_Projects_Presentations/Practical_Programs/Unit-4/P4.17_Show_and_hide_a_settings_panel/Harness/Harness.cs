// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using ShowAndHideASettingsPanel;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Kit.Print("Width", Kit.Form.ClientSize.Width);
        Kit.Click("btnSettings");
        Kit.Print("Open", $"{Kit.Find("pnlSettings").Visible}, width {Kit.Form.ClientSize.Width}");
        Kit.Print("Minutes enabled", Kit.Find("numMinutes").Enabled);
        Kit.Find<CheckBox>("chkReminder").Checked = true;
        Kit.Print("Minutes enabled", Kit.Find("numMinutes").Enabled);
        Kit.Click("btnSettings");
        Kit.Print("Closed", $"{Kit.Find("pnlSettings").Visible}, width {Kit.Form.ClientSize.Width}");
    });
}
