using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Windows.Forms;

namespace MarksFileViewer
{
    public class MainForm : Form
    {
        private readonly ListView lvwMarks = new ListView { Name = "lvwMarks", Dock = DockStyle.Fill, View = View.Details };
        private readonly Label lblSummary = new Label { Name = "lblSummary", Dock = DockStyle.Bottom, Height = 22, Text = "Open a marks file." };

        public MainForm()
        {
            Text = "Marks viewer";
            ClientSize = new Size(300, 180);
            lvwMarks.Columns.Add("Name", 180);
            lvwMarks.Columns.Add("Marks", 80);
            Button btnOpen = new Button { Name = "btnOpen", Text = "Open marks file...", Dock = DockStyle.Top, Height = 28 };
            btnOpen.Click += (sender, e) =>
            {
                using OpenFileDialog dialog = new OpenFileDialog { Filter = "CSV files (*.csv)|*.csv" };
                if (dialog.ShowDialog(this) == DialogResult.OK)
                {
                    LoadMarks(File.ReadAllLines(dialog.FileName));
                }
            };
            Controls.Add(lvwMarks);
            Controls.Add(btnOpen);
            Controls.Add(lblSummary);
        }

        internal void LoadMarks(string[] lines)
        {
            lvwMarks.Items.Clear();
            int bad = 0, total = 0;
            foreach (string line in lines)
            {
                string[] parts = line.Split(',');
                if (parts.Length == 2 && parts[0].Trim().Length > 0 && int.TryParse(parts[1], out int marks) && marks >= 0 && marks <= 100)
                {
                    lvwMarks.Items.Add(new ListViewItem(new[] { parts[0].Trim(), marks.ToString() }));
                    total += marks;
                }
                else
                {
                    bad++;
                }
            }

            int good = lvwMarks.Items.Count;
            lblSummary.Text = good == 0 ? $"No marks found, {bad} bad lines." : $"{good} students, average {(double)total / good:F1}, {bad} bad lines.";
        }
    }
}
