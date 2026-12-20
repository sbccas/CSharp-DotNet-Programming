// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using UserControlDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Kit.Print("At start", Kit.Text("lblTotal"));
        Control Box(string entry) => Kit.Find(entry).Controls["txtMark"]!;
        Box("entry1").Text = "70";
        Box("entry2").Text = "85";
        Kit.Print("Two entered", Kit.Text("lblTotal"));
        Box("entry3").Text = "101";
        Kit.Print("101 is refused", Kit.Text("lblTotal"));
        Box("entry3").Text = "90";
        Kit.Print("All valid", Kit.Text("lblTotal"));
        Kit.Print("Instances of the control", Kit.Form.Controls.OfType<MarkEntry>().Count());
        Kit.Print("Caption of the second", ((MarkEntry)Kit.Find("entry2")).Subject);
    });
}
