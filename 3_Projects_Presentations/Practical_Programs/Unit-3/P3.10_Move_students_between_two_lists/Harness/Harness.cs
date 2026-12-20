// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using MoveStudentsBetweenTwoLists;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        ListBox present = Kit.Find<ListBox>("lstPresent");
        ListBox absent = Kit.Find<ListBox>("lstAbsent");
        Kit.Click("btnToAbsent");
        Kit.Print("Nothing selected", Kit.Text("lblCount"));
        present.SelectedItem = "Ravi";
        Kit.Click("btnToAbsent");
        present.SelectedItem = "Asha";
        Kit.Click("btnToAbsent");
        Kit.Print("Absent", string.Join(", ", absent.Items.Cast<string>()));
        absent.SelectedItem = "Ravi";
        Kit.Click("btnToPresent");
        Kit.Print("Present", string.Join(", ", present.Items.Cast<string>()));
        Kit.Print("Counts", Kit.Text("lblCount"));
    });
}
