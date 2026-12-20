// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using StudentProfileOnTabs;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        TabControl tabs = Kit.Find<TabControl>("tabs");
        tabs.SelectedIndex = 2;
        Kit.Print("Empty", Kit.Text("lblSummary"));
        tabs.SelectedIndex = 0;
        tabs.TabPages[0].Controls["txtName"]!.Text = "Ravi";
        tabs.SelectedIndex = 1;
        ((NumericUpDown)tabs.TabPages[1].Controls["numSemester"]!).Value = 4;
        tabs.SelectedIndex = 2;
        Kit.Print("Filled", Kit.Text("lblSummary"));
    });
}
