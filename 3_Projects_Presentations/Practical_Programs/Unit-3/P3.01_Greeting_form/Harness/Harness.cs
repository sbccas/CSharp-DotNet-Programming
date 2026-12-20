// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using GreetingForm;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Kit.Click("btnGreet");
        Kit.Print("Empty", Kit.Text("lblResult"));
        Kit.Set("txtName", "  Asha  ");
        Kit.Click("btnGreet");
        Kit.Print("Named", Kit.Text("lblResult"));
    });
}
