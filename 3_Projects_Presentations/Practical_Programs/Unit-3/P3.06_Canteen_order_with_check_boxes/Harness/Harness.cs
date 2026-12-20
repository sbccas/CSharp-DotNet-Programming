// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using CanteenOrderWithCheckBoxes;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Kit.Print("Start", Kit.Text("lblTotal"));
        Kit.Find<CheckBox>("chkTea").Checked = true;
        Kit.Find<CheckBox>("chkSandwich").Checked = true;
        Kit.Print("Two items", Kit.Text("lblTotal"));
        Kit.Find<CheckBox>("chkTea").Checked = false;
        Kit.Print("Tea removed", Kit.Text("lblTotal"));
        Kit.Click("btnClear");
        Kit.Print("Cleared", Kit.Text("lblTotal"));
    });
}
