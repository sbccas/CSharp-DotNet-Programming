// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using StatusBarWithLineAndColumn;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        TextBox box = Kit.Find<TextBox>("txtText");
        box.Focus();
        foreach (int index in new[] { 0, 5, 12, box.TextLength })
        {
            box.Select(index, 0);
            Kit.Key(box, Keys.ShiftKey);
            Kit.Print("Index " + index, Kit.Item("lblPosition").Text);
        }
    });
}
