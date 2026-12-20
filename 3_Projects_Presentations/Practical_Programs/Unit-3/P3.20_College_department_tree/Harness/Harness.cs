// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using CollegeDepartmentTree;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        TreeView tree = Kit.Find<TreeView>("tvwCollege");
        tree.SelectedNode = tree.Nodes[0].Nodes[0];
        Kit.Print("Path", Kit.Text("lblPath"));
        Kit.Set("txtCourse", "MSc IT");
        Kit.Click("btnAdd");
        Kit.Print("On a course", Kit.Text("lblPath"));
        tree.SelectedNode = tree.Nodes[0];
        Kit.Click("btnAdd");
        Kit.Print("Added", Kit.Text("lblPath"));
        Kit.Print("Courses in department", tree.Nodes[0].Nodes.Count);
    });
}
