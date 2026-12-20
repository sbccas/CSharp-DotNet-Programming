using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace TreeViewDemo
{
    public class MainForm : Form
    {
        private readonly TreeView tvwCollege = new TreeView { Name = "tvwCollege", Location = new Point(15, 15), Size = new Size(250, 180), HideSelection = false };
        private readonly TextBox txtNode = new TextBox { Name = "txtNode", Location = new Point(280, 15), Width = 100 };
        private readonly Label lblPath = new Label { Name = "lblPath", Location = new Point(15, 205), AutoSize = true, Text = "Select a node" };

        public MainForm()
        {
            Text = "TreeView demo";
            ClientSize = new Size(395, 235);
            TreeNode root = tvwCollege.Nodes.Add("College");
            foreach (string course in new[] { "B.Sc. (I.T.)", "M.Sc. (I.T.)" })
            {
                TreeNode courseNode = root.Nodes.Add(course);
                courseNode.Nodes.Add("Semester 1");
                courseNode.Nodes.Add("Semester 2");
            }
            tvwCollege.ExpandAll();

            Button btnAdd = new Button { Name = "btnAdd", Text = "Add child", Location = new Point(280, 45), Width = 100 };
            Button btnRemove = new Button { Name = "btnRemove", Text = "Remove", Location = new Point(280, 75), Width = 100 };
            btnAdd.Click += BtnAdd_Click;
            btnRemove.Click += BtnRemove_Click;
            tvwCollege.AfterSelect += (sender, e) => lblPath.Text = e.Node!.FullPath;
            Controls.AddRange(new Control[] { tvwCollege, txtNode, btnAdd, btnRemove, lblPath });
        }

        private void BtnAdd_Click(object? sender, EventArgs e)
        {
            TreeNode? parent = tvwCollege.SelectedNode;
            if (parent == null || txtNode.Text.Trim().Length == 0)
            {
                lblPath.Text = "Select a node and type a name";
                return;
            }
            parent.Nodes.Add(txtNode.Text.Trim());
            parent.Expand();
            lblPath.Text = "Nodes in the tree: " + CountNodes(tvwCollege.Nodes);
        }

        private void BtnRemove_Click(object? sender, EventArgs e)
        {
            TreeNode? node = tvwCollege.SelectedNode;
            if (node == null || node.Parent == null)
            {
                lblPath.Text = "Select a node below the root";
                return;
            }
            node.Remove();
            lblPath.Text = "Nodes in the tree: " + CountNodes(tvwCollege.Nodes);
        }

        // Recursion: count this level and everything below it.
        private static int CountNodes(TreeNodeCollection nodes)
        {
            int total = 0;
            foreach (TreeNode node in nodes)
            {
                total += 1 + CountNodes(node.Nodes);
            }
            return total;
        }
    }
}
