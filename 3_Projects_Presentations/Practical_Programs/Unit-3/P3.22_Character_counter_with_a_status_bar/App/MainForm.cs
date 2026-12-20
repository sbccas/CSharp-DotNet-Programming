using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace CharacterCounterWithAStatusBar
{
    public class MainForm : Form
    {
        private readonly TextBox txtText = new TextBox { Name = "txtText", Multiline = true, Dock = DockStyle.Fill };
        private readonly ToolStripStatusLabel lblCount = new ToolStripStatusLabel { Name = "lblCount" };
        private readonly ToolStripStatusLabel lblState = new ToolStripStatusLabel { Name = "lblState" };

        public MainForm()
        {
            Text = "Counter";
            ClientSize = new Size(300, 140);
            StatusStrip status = new StatusStrip { Name = "status" };
            status.Items.AddRange(new ToolStripItem[] { lblCount, lblState });
            txtText.TextChanged += (sender, e) => ShowCounts();
            Controls.Add(txtText);
            Controls.Add(status);
            ShowCounts();
        }

        private void ShowCounts()
        {
            int words = txtText.Text.Split(new[] { ' ', '\r', '\n', '\t' }, StringSplitOptions.RemoveEmptyEntries).Length;
            lblCount.Text = $"{txtText.TextLength} characters, {words} words";
            lblState.Text = txtText.TextLength > 50 ? "Too long" : "OK";
        }
    }
}
