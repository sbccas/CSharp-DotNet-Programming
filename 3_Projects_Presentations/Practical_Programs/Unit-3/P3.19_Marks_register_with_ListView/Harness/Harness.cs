// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using MarksRegisterWithListView;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        ListView list = Kit.Find<ListView>("lvwMarks");
        void Add(string name, string marks)
        {
            Kit.Set("txtName", name);
            Kit.Set("txtMarks", marks);
            Kit.Click("btnAdd");
        }
        Kit.Print("Start", Kit.Text("lblAverage"));
        Add("Asha", "78");
        Add("Ravi", "64");
        Add("Meera", "91");
        Kit.Print("Average", Kit.Text("lblAverage"));
        Add("Farhan", "200");
        Kit.Print("Bad marks", Kit.Text("lblAverage"));
        list.Items[1].Selected = true;
        Kit.Click("btnRemove");
        Kit.Print("After removing", Kit.Text("lblAverage"));
    });
}
