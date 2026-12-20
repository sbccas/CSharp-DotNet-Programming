using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace MarksRegisterWithListView
{
    public class MainForm : Form
    {
        private readonly TextBox txtName = new TextBox { Name = "txtName", Location = new Point(12, 12), Width = 120 };
        private readonly TextBox txtMarks = new TextBox { Name = "txtMarks", Location = new Point(140, 12), Width = 60 };
        private readonly ListView lvwMarks = new ListView { Name = "lvwMarks", Location = new Point(12, 44), Size = new Size(270, 110), View = View.Details, FullRowSelect = true, HideSelection = false };
        private readonly Label lblAverage = new Label { Name = "lblAverage", Location = new Point(12, 196), AutoSize = true };

        public MainForm()
        {
            Text = "Marks register";
            ClientSize = new Size(296, 222);
            lvwMarks.Columns.Add("Name", 170);
            lvwMarks.Columns.Add("Marks", 70);
            Button btnAdd = new Button { Name = "btnAdd", Text = "Add", Location = new Point(207, 11) };
            Button btnRemove = new Button { Name = "btnRemove", Text = "Remove", Location = new Point(12, 162) };
            btnAdd.Click += btnAdd_Click;
            btnRemove.Click += (sender, e) =>
            {
                if (lvwMarks.SelectedItems.Count > 0)
                {
                    lvwMarks.Items.Remove(lvwMarks.SelectedItems[0]);
                    ShowAverage();
                }
            };
            Controls.AddRange(new Control[] { txtName, txtMarks, btnAdd, lvwMarks, btnRemove, lblAverage });
            ShowAverage();
        }

        private void btnAdd_Click(object? sender, EventArgs e)
        {
            if (txtName.Text.Trim().Length == 0 || !int.TryParse(txtMarks.Text, out int marks) || marks < 0 || marks > 100)
            {
                lblAverage.Text = "Enter a name and marks from 0 to 100.";
                return;
            }

            ListViewItem item = new ListViewItem(txtName.Text.Trim());
            item.SubItems.Add(marks.ToString());
            lvwMarks.Items.Add(item);
            txtName.Clear();
            txtMarks.Clear();
            ShowAverage();
        }

        private void ShowAverage()
        {
            double total = 0;
            foreach (ListViewItem item in lvwMarks.Items)
            {
                total += int.Parse(item.SubItems[1].Text);
            }

            lblAverage.Text = lvwMarks.Items.Count == 0 ? "No students yet." : $"Average of {lvwMarks.Items.Count}: {total / lvwMarks.Items.Count:F1}";
        }
    }
}
