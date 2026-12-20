using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace SubjectListManager
{
    public class MainForm : Form
    {
        private readonly TextBox txtSubject = new TextBox { Name = "txtSubject", Location = new Point(12, 12), Width = 160 };
        private readonly ListBox lstSubjects = new ListBox { Name = "lstSubjects", Location = new Point(12, 44), Size = new Size(160, 100), SelectionMode = SelectionMode.MultiExtended };
        private readonly Button btnRemove = new Button { Name = "btnRemove", Text = "Remove", Location = new Point(180, 44), Enabled = false };
        private readonly Label lblCount = new Label { Name = "lblCount", Location = new Point(12, 152), AutoSize = true };

        public MainForm()
        {
            Text = "Subjects";
            ClientSize = new Size(268, 178);
            Button btnAdd = new Button { Name = "btnAdd", Text = "Add", Location = new Point(180, 11) };
            Button btnClear = new Button { Name = "btnClear", Text = "Clear", Location = new Point(180, 76) };
            btnAdd.Click += (sender, e) =>
            {
                if (txtSubject.Text.Trim().Length > 0)
                {
                    lstSubjects.Items.Add(txtSubject.Text.Trim());
                    txtSubject.Clear();
                    ShowCount();
                }
            };
            btnRemove.Click += (sender, e) =>
            {
                for (int i = lstSubjects.SelectedIndices.Count - 1; i >= 0; i--)
                {
                    lstSubjects.Items.RemoveAt(lstSubjects.SelectedIndices[i]);
                }

                ShowCount();
            };
            btnClear.Click += (sender, e) =>
            {
                lstSubjects.Items.Clear();
                ShowCount();
            };
            lstSubjects.SelectedIndexChanged += (sender, e) => btnRemove.Enabled = lstSubjects.SelectedIndices.Count > 0;
            Controls.AddRange(new Control[] { txtSubject, btnAdd, lstSubjects, btnRemove, btnClear, lblCount });
            ShowCount();
        }

        private void ShowCount()
        {
            btnRemove.Enabled = lstSubjects.SelectedIndices.Count > 0;
            lblCount.Text = $"Subjects: {lstSubjects.Items.Count}";
        }
    }
}
