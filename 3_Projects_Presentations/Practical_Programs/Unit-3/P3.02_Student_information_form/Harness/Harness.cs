// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using StudentInformationForm;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Kit.Set("txtRoll", "abc");
        Kit.Click("btnShow");
        Kit.Print("Bad roll", Kit.Text("lblResult"));
        Kit.Set("txtRoll", "12");
        Kit.Click("btnShow");
        Kit.Print("No name", Kit.Text("lblResult"));
        Kit.Set("txtName", "Ravi");
        Kit.Set("txtCity", "Surat");
        Kit.Click("btnShow");
        Kit.Print("Summary", Kit.Text("lblResult").Replace("\n", " | "));
    });
}
