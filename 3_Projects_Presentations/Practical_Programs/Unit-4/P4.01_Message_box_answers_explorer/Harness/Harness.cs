// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using MessageBoxAnswersExplorer;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        foreach ((string button, DialogResult answer) in new[] { ("btnDelete", DialogResult.Yes), ("btnDelete", DialogResult.No), ("btnSend", DialogResult.OK), ("btnSend", DialogResult.Cancel) })
        {
            Kit.DialogInfo box = Kit.Dialog(() => Kit.Click(button), answer);
            Kit.Print(box.Title + " / " + box.Message, Kit.Text("lblAnswer"));
        }
    });
}
