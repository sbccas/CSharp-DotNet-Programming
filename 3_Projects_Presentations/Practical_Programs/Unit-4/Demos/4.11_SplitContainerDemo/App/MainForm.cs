using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace SplitContainerDemo
{
    public class MainForm : Form
    {
        private readonly SplitContainer split = new SplitContainer { Name = "split", Dock = DockStyle.Fill, FixedPanel = FixedPanel.Panel1 };
        private readonly ListBox lstSubjects = new ListBox { Name = "lstSubjects", Dock = DockStyle.Fill };
        private readonly Label lblDetail = new Label { Name = "lblDetail", Dock = DockStyle.Fill, Padding = new Padding(8), Text = "Choose a subject." };

        public MainForm()
        {
            Text = "SplitContainer demo";
            ClientSize = new Size(400, 170);
            lstSubjects.Items.AddRange(new object[] { "C#.NET", "Database", "Networks" });
            lstSubjects.SelectedIndexChanged += (sender, e) => lblDetail.Text = "Practical file for " + lstSubjects.SelectedItem;
            split.SplitterMoved += (sender, e) => Text = $"List width: {split.SplitterDistance}";
            split.Panel1.Controls.Add(lstSubjects);
            split.Panel2.Controls.Add(lblDetail);
            Controls.Add(split);
            split.Panel1MinSize = 80;
            split.SplitterDistance = 130;
        }
    }
}
