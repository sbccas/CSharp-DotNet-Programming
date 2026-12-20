// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using ReusableMarksEntryUserControl;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        TextBox Box(int i) => (TextBox)Kit.Find("mark" + i).Controls["txtValue"]!;
        Kit.Print("Start", Kit.Text("lblTotal"));
        Box(0).Text = "70";
        Box(1).Text = "65";
        Box(2).Text = "80";
        Kit.Print("Total", Kit.Text("lblTotal"));
        Box(1).Text = "650";
        Kit.Print("Invalid", Kit.Text("lblTotal"));
    });
}
