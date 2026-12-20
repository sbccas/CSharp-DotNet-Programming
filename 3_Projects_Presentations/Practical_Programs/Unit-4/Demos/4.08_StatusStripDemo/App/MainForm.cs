using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace StatusStripDemo
{
    public class MainForm : Form
    {
        private readonly TextBox txtNote = new TextBox { Name = "txtNote", Multiline = true, Dock = DockStyle.Fill };
        private readonly ToolStripStatusLabel lblMessage = new ToolStripStatusLabel { Name = "lblMessage", Text = "Ready", Spring = true, TextAlign = ContentAlignment.MiddleLeft };
        private readonly ToolStripProgressBar prgLength = new ToolStripProgressBar { Name = "prgLength", Maximum = 100 };
        private readonly ToolStripStatusLabel lblCount = new ToolStripStatusLabel { Name = "lblCount", Text = "0 characters, 1 line" };

        public MainForm()
        {
            Text = "StatusStrip demo";
            ClientSize = new Size(360, 160);
            StatusStrip status = new StatusStrip { Name = "status" };
            status.Items.AddRange(new ToolStripItem[] { lblMessage, prgLength, lblCount });
            txtNote.TextChanged += txtNote_TextChanged;
            Controls.Add(txtNote);
            Controls.Add(status);
        }

        private void txtNote_TextChanged(object? sender, EventArgs e)
        {
            int characters = txtNote.TextLength;
            int lines = txtNote.Text.Split('\n').Length;
            lblCount.Text = $"{characters} characters, {lines} {(lines == 1 ? "line" : "lines")}";
            prgLength.Value = Math.Min(characters, prgLength.Maximum);
            lblMessage.Text = characters > prgLength.Maximum ? "Over the 100 character limit" : "Editing";
        }
    }
}
