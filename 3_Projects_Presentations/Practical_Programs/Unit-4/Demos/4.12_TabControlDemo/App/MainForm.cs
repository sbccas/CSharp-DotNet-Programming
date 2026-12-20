using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace TabControlDemo
{
    public class MainForm : Form
    {
        private readonly TabControl tabs = new TabControl { Name = "tabs", Dock = DockStyle.Fill };
        private readonly TextBox txtName = new TextBox { Name = "txtName", Location = new Point(70, 12), Width = 160 };
        private readonly NumericUpDown numMarks = new NumericUpDown { Name = "numMarks", Location = new Point(70, 12), Width = 80, Maximum = 100 };
        private readonly Label lblSummary = new Label { Name = "lblSummary", AutoSize = true, Location = new Point(12, 16) };
        private readonly Label lblMessage = new Label { Name = "lblMessage", Dock = DockStyle.Bottom, Height = 22 };

        public MainForm()
        {
            Text = "TabControl demo";
            ClientSize = new Size(300, 130);
            TabPage pageStudent = new TabPage("Student");
            TabPage pageMarks = new TabPage("Marks");
            TabPage pageSummary = new TabPage("Summary");
            pageStudent.Controls.Add(new Label { Text = "Name", Location = new Point(12, 15), AutoSize = true });
            pageStudent.Controls.Add(txtName);
            pageMarks.Controls.Add(new Label { Text = "Marks", Location = new Point(12, 15), AutoSize = true });
            pageMarks.Controls.Add(numMarks);
            pageSummary.Controls.Add(lblSummary);
            tabs.TabPages.AddRange(new[] { pageStudent, pageMarks, pageSummary });

            tabs.Selecting += (sender, e) =>
            {
                if (e.TabPage == pageSummary && txtName.Text.Trim().Length == 0)
                {
                    e.Cancel = true;
                    lblMessage.Text = "Enter a name before the summary.";
                }
            };
            tabs.SelectedIndexChanged += (sender, e) =>
            {
                lblMessage.Text = "Page: " + tabs.SelectedTab!.Text;
                lblSummary.Text = $"{txtName.Text.Trim()}: {numMarks.Value} marks";
            };

            Controls.Add(tabs);
            Controls.Add(lblMessage);
        }
    }
}
