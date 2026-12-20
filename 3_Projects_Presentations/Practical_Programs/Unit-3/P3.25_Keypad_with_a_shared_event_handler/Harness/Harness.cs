// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using KeypadWithASharedEventHandler;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        foreach (string d in new[] { "9", "8", "7", "6" }) Kit.Click("btn" + d);
        Kit.Print("Typed", Kit.Text("txtNumber"));
        Kit.Click("btnDelete");
        Kit.Print("Deleted", Kit.Text("txtNumber"));
        for (int i = 0; i < 12; i++) Kit.Click("btn1");
        Kit.Print("Limited", Kit.Text("txtNumber"));
        Kit.Click("btnClear");
        Kit.Print("Length", Kit.Text("txtNumber").Length);
    });
}
