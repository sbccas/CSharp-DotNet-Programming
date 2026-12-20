// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using LabelDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Label result = Kit.Find<Label>("lblResult");
        Kit.Print("At start", result.Text);
        Kit.Set("txtRoll", "abc");
        Kit.Click("btnShow");
        Kit.Print("Wrong input", result.Text + " (" + result.ForeColor.Name + ")");
        Kit.Set("txtRoll", "42");
        Kit.Click("btnShow");
        Kit.Print("Right input", result.Text + " (" + result.ForeColor.Name + ")");
        Label title = Kit.Find<Label>("lblTitle");
        Kit.Print("Heading is bold", title.Font.Bold);
        Kit.Print("Heading auto size", title.AutoSize);
    });
}
