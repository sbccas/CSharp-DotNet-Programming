using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace StatusBarWithLineAndColumn
{
    public class MainForm : Form
    {
        private readonly TextBox txtText = new TextBox { Name = "txtText", Multiline = true, Dock = DockStyle.Fill, Text = "first line\r\nsecond line\r\nthird" };
        private readonly ToolStripStatusLabel lblPosition = new ToolStripStatusLabel { Name = "lblPosition" };

        public MainForm()
        {
            Text = "Cursor position";
            ClientSize = new Size(280, 130);
            StatusStrip status = new StatusStrip { Name = "status" };
            status.Items.Add(lblPosition);
            txtText.KeyUp += (sender, e) => ShowPosition();
            txtText.MouseUp += (sender, e) => ShowPosition();
            txtText.TextChanged += (sender, e) => ShowPosition();
            Controls.Add(txtText);
            Controls.Add(status);
            ShowPosition();
        }

        private void ShowPosition()
        {
            int index = txtText.SelectionStart;
            int line = txtText.GetLineFromCharIndex(index);
            int column = index - txtText.GetFirstCharIndexFromLine(line);
            lblPosition.Text = $"Line {line + 1}, column {column + 1}";
        }
    }
}
