using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace ListBoxDemo
{
    public class MainForm : Form
    {
        private readonly TextBox txtSubject = new TextBox { Name = "txtSubject", Location = new Point(20, 20), Width = 170 };
        private readonly ListBox lstSubjects = new ListBox { Name = "lstSubjects", Location = new Point(20, 55), Size = new Size(170, 110) };
        private readonly Label lblInfo = new Label { Name = "lblInfo", Location = new Point(20, 175), AutoSize = true };

        public MainForm()
        {
            Text = "ListBox demo";
            ClientSize = new Size(300, 205);
            lstSubjects.Items.AddRange(new object[] { "C#.NET", "DBMS", "Java" });

            Button btnAdd = new Button { Name = "btnAdd", Text = "Add", Location = new Point(205, 18) };
            Button btnRemove = new Button { Name = "btnRemove", Text = "Remove", Location = new Point(205, 55) };
            btnAdd.Click += BtnAdd_Click;
            btnRemove.Click += BtnRemove_Click;
            lstSubjects.SelectedIndexChanged += (sender, e) => ShowInfo();

            Controls.AddRange(new Control[] { txtSubject, lstSubjects, btnAdd, btnRemove, lblInfo });
            ShowInfo();
        }

        private void BtnAdd_Click(object? sender, EventArgs e)
        {
            string subject = txtSubject.Text.Trim();
            if (subject.Length == 0 || lstSubjects.Items.Contains(subject))
            {
                lblInfo.Text = "Enter a new, non-empty subject";
                return;
            }
            lstSubjects.Items.Add(subject);
            lstSubjects.SelectedItem = subject;
            txtSubject.Clear();
            ShowInfo();
        }

        private void BtnRemove_Click(object? sender, EventArgs e)
        {
            int index = lstSubjects.SelectedIndex;
            if (index < 0)
            {
                lblInfo.Text = "Select a subject first";
                return;
            }
            lstSubjects.Items.RemoveAt(index);
            ShowInfo();
        }

        private void ShowInfo()
        {
            string selected = lstSubjects.SelectedItem?.ToString() ?? "(none)";
            lblInfo.Text = "Selected: " + selected + "   Items: " + lstSubjects.Items.Count;
        }
    }
}
