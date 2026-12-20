using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace StatusBarDemo
{
    public class MainForm : Form
    {
        private readonly TextBox txtNote = new TextBox { Name = "txtNote", Multiline = true, Dock = DockStyle.Fill };
        private readonly ToolStripStatusLabel tslMessage = new ToolStripStatusLabel { Name = "tslMessage", Text = "Ready", Spring = true, TextAlign = ContentAlignment.MiddleLeft };
        private readonly ToolStripStatusLabel tslCount = new ToolStripStatusLabel { Name = "tslCount", Text = "0 characters" };

        public MainForm()
        {
            Text = "StatusBar demo";
            ClientSize = new Size(330, 150);
            StatusStrip stsMain = new StatusStrip { Name = "stsMain" };
            stsMain.Items.AddRange(new ToolStripItem[] { tslMessage, tslCount });
            txtNote.TextChanged += (sender, e) =>
            {
                tslMessage.Text = "Editing";
                tslCount.Text = txtNote.TextLength + " characters";
            };
            Controls.Add(txtNote);
            Controls.Add(stsMain);
        }
    }
}
