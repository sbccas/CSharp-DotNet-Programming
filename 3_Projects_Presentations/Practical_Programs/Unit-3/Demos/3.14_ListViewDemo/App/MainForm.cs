using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace ListViewDemo
{
    public class MainForm : Form
    {
        private readonly ListView lvwStudents = new ListView { Name = "lvwStudents", Location = new Point(15, 15), Size = new Size(330, 140), View = View.Details, FullRowSelect = true, GridLines = true, MultiSelect = false };
        private readonly TextBox txtName = new TextBox { Name = "txtName", Location = new Point(15, 168), Width = 160 };
        private readonly TextBox txtMarks = new TextBox { Name = "txtMarks", Location = new Point(185, 168), Width = 60 };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(15, 235), AutoSize = true };
        private int nextRoll = 101;

        public MainForm()
        {
            Text = "ListView demo";
            ClientSize = new Size(360, 260);
            lvwStudents.Columns.Add("Roll", 60);
            lvwStudents.Columns.Add("Name", 180);
            lvwStudents.Columns.Add("Marks", 70);
            AddStudent("Asha", 78);
            AddStudent("Ravi", 64);
            AddStudent("Meera", 91);

            Button btnAdd = new Button { Name = "btnAdd", Text = "Add", Location = new Point(255, 166) };
            Button btnRemove = new Button { Name = "btnRemove", Text = "Remove selected", Location = new Point(15, 200), Width = 130 };
            btnAdd.Click += BtnAdd_Click;
            btnRemove.Click += BtnRemove_Click;
            lvwStudents.SelectedIndexChanged += (sender, e) =>
            {
                if (lvwStudents.SelectedItems.Count > 0)
                {
                    ListViewItem row = lvwStudents.SelectedItems[0];
                    lblStatus.Text = row.SubItems[1].Text + " scored " + row.SubItems[2].Text;
                }
            };
            Controls.AddRange(new Control[] { lvwStudents, txtName, txtMarks, btnAdd, btnRemove, lblStatus });
        }

        private void AddStudent(string name, int marks)
        {
            ListViewItem row = new ListViewItem(nextRoll.ToString());
            row.SubItems.Add(name);
            row.SubItems.Add(marks.ToString());
            lvwStudents.Items.Add(row);
            nextRoll++;
        }

        private void BtnAdd_Click(object? sender, EventArgs e)
        {
            string name = txtName.Text.Trim();
            if (name.Length == 0 || !int.TryParse(txtMarks.Text, out int marks) || marks < 0 || marks > 100)
            {
                lblStatus.Text = "Enter a name and marks from 0 to 100";
                return;
            }
            AddStudent(name, marks);
            lblStatus.Text = "Added. Rows: " + lvwStudents.Items.Count;
        }

        private void BtnRemove_Click(object? sender, EventArgs e)
        {
            if (lvwStudents.SelectedItems.Count == 0)
            {
                lblStatus.Text = "Select a row first";
                return;
            }
            lvwStudents.Items.Remove(lvwStudents.SelectedItems[0]);
            lblStatus.Text = "Removed. Rows: " + lvwStudents.Items.Count;
        }
    }
}
