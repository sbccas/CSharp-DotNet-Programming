using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace StudentProfileOnTabs
{
    public class MainForm : Form
    {
        private readonly TabControl tabs = new TabControl { Name = "tabs", Dock = DockStyle.Fill };
        private readonly TextBox txtName = new TextBox { Name = "txtName", Location = new Point(80, 12), Width = 150 };
        private readonly NumericUpDown numSemester = new NumericUpDown { Name = "numSemester", Location = new Point(80, 12), Width = 60, Minimum = 1, Maximum = 6 };
        private readonly Label lblSummary = new Label { Name = "lblSummary", Location = new Point(12, 12), AutoSize = true };

        public MainForm()
        {
            Text = "Profile";
            ClientSize = new Size(280, 130);
            TabPage personal = new TabPage("Personal");
            personal.Controls.Add(new Label { Text = "Name", Location = new Point(12, 15), AutoSize = true });
            personal.Controls.Add(txtName);
            TabPage academic = new TabPage("Academic");
            academic.Controls.Add(new Label { Text = "Semester", Location = new Point(12, 15), AutoSize = true });
            academic.Controls.Add(numSemester);
            TabPage summary = new TabPage("Summary");
            summary.Controls.Add(lblSummary);
            tabs.TabPages.AddRange(new[] { personal, academic, summary });
            tabs.SelectedIndexChanged += (sender, e) =>
            {
                if (tabs.SelectedTab == summary)
                {
                    string name = txtName.Text.Trim().Length == 0 ? "(no name)" : txtName.Text.Trim();
                    lblSummary.Text = $"{name}, semester {numSemester.Value}";
                }
            };
            Controls.Add(tabs);
        }
    }
}
