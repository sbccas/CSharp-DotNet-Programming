// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using FourFunctionCalculator;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Kit.Click("btnAdd");
        Kit.Print("Empty", Kit.Text("lblResult"));
        Kit.Set("txtFirst", "15");
        Kit.Set("txtSecond", "4");
        foreach (string b in new[] { "btnAdd", "btnSubtract", "btnMultiply", "btnDivide" })
        {
            Kit.Click(b);
            Kit.Print(b, Kit.Text("lblResult"));
        }
        Kit.Set("txtSecond", "0");
        Kit.Click("btnDivide");
        Kit.Print("Zero", Kit.Text("lblResult"));
    });
}
