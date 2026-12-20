using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace ComboBoxDemo
{
    public class MainForm : Form
    {
        private readonly ComboBox cboCourse = new ComboBox { Name = "cboCourse", Location = new Point(100, 17), Width = 180, DropDownStyle = ComboBoxStyle.DropDownList };
        private readonly ComboBox cboSemester = new ComboBox { Name = "cboSemester", Location = new Point(100, 52), Width = 180, DropDownStyle = ComboBoxStyle.DropDownList, Enabled = false };
        private readonly Label lblChoice = new Label { Name = "lblChoice", Location = new Point(20, 95), AutoSize = true, Text = "Choose a course" };

        public MainForm()
        {
            Text = "ComboBox demo";
            ClientSize = new Size(310, 130);
            cboCourse.Items.AddRange(new object[] { "B.Sc. (I.T.)", "M.Sc. (I.T.)" });
            cboCourse.SelectedIndexChanged += CboCourse_SelectedIndexChanged;
            cboSemester.SelectedIndexChanged += (sender, e) => lblChoice.Text = cboCourse.SelectedItem + ", " + cboSemester.SelectedItem;

            Controls.Add(new Label { Text = "Course:", Location = new Point(20, 20), AutoSize = true });
            Controls.Add(new Label { Text = "Semester:", Location = new Point(20, 55), AutoSize = true });
            Controls.AddRange(new Control[] { cboCourse, cboSemester, lblChoice });
        }

        private void CboCourse_SelectedIndexChanged(object? sender, EventArgs e)
        {
            int semesters = cboCourse.SelectedIndex == 0 ? 6 : 4;
            cboSemester.Items.Clear();
            for (int i = 1; i <= semesters; i++)
            {
                cboSemester.Items.Add("Semester " + i);
            }
            cboSemester.Enabled = true;
            lblChoice.Text = "Now choose a semester";
        }
    }
}
