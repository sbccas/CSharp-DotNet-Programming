// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using ElectiveSubjectChooserWithComboBox;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        ComboBox box = Kit.Find<ComboBox>("cboElective");
        Kit.Print("Selected at start", box.SelectedIndex);
        box.SelectedIndex = 1;
        Kit.Print("Chosen", Kit.Text("lblResult"));
        Kit.Set("txtNew", "python");
        Kit.Click("btnAdd");
        Kit.Print("Duplicate", Kit.Text("lblResult"));
        Kit.Set("txtNew", "Data mining");
        Kit.Click("btnAdd");
        Kit.Print("Added", Kit.Text("lblResult"));
    });
}
