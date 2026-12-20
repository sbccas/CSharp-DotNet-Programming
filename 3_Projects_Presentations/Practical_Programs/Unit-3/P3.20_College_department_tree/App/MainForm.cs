using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace CollegeDepartmentTree
{
    public class MainForm : Form
    {
        private readonly TreeView tvwCollege = new TreeView { Name = "tvwCollege", Location = new Point(12, 12), Size = new Size(240, 130), HideSelection = false, PathSeparator = " > " };
        private readonly TextBox txtCourse = new TextBox { Name = "txtCourse", Location = new Point(12, 150), Width = 150 };
        private readonly Label lblPath = new Label { Name = "lblPath", Location = new Point(12, 184), AutoSize = true };

        public MainForm()
        {
            Text = "Departments";
            ClientSize = new Size(264, 210);
            tvwCollege.Nodes.Add("Computer Science").Nodes.Add("BCA");
            tvwCollege.Nodes.Add("Commerce").Nodes.Add("B.Com");
            tvwCollege.ExpandAll();
            tvwCollege.AfterSelect += (sender, e) => lblPath.Text = e.Node!.FullPath;
            Button btnAdd = new Button { Name = "btnAdd", Text = "Add course", Location = new Point(170, 149), Width = 82 };
            btnAdd.Click += btnAdd_Click;
            Controls.AddRange(new Control[] { tvwCollege, txtCourse, btnAdd, lblPath });
        }

        private void btnAdd_Click(object? sender, EventArgs e)
        {
            TreeNode? node = tvwCollege.SelectedNode;
            if (node == null || node.Level != 0 || txtCourse.Text.Trim().Length == 0)
            {
                lblPath.Text = "Select a department and type a course.";
                return;
            }

            tvwCollege.SelectedNode = node.Nodes.Add(txtCourse.Text.Trim());
            txtCourse.Clear();
        }
    }
}
