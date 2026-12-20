// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using TreeViewDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        TreeView tree = Kit.Find<TreeView>("tvwCollege");
        TreeNode root = tree.Nodes[0];
        Kit.Print("Nodes at start", tree.GetNodeCount(true));
        tree.SelectedNode = root.Nodes[0].Nodes[1];
        Kit.Print("Selected path", Kit.Text("lblPath"));
        Kit.Print("Level of the selected node", tree.SelectedNode.Level);
        tree.SelectedNode = root.Nodes[1];
        Kit.Set("txtNode", "Semester 3");
        Kit.Click("btnAdd");
        Kit.Print("After adding a child", Kit.Text("lblPath"));
        tree.SelectedNode = root;
        Kit.Click("btnRemove");
        Kit.Print("Removing the root", Kit.Text("lblPath"));
        tree.SelectedNode = root.Nodes[0];
        Kit.Click("btnRemove");
        Kit.Print("Removing a course with its semesters", Kit.Text("lblPath"));
    });
}
