using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace TextStyleToolbar
{
    public class MainForm : Form
    {
        private readonly TextBox txtText = new TextBox { Name = "txtText", Multiline = true, Dock = DockStyle.Fill, Text = "Format this sentence." };
        private readonly ToolStripButton tsbBold = new ToolStripButton { Name = "tsbBold", Text = "Bold", CheckOnClick = true };
        private readonly ToolStripButton tsbItalic = new ToolStripButton { Name = "tsbItalic", Text = "Italic", CheckOnClick = true };

        public MainForm()
        {
            Text = "Text style";
            ClientSize = new Size(300, 140);
            ToolStrip strip = new ToolStrip { Name = "strip" };
            ToolStripButton tsbClear = new ToolStripButton { Name = "tsbClear", Text = "Clear" };
            tsbBold.CheckedChanged += (sender, e) => ApplyStyle();
            tsbItalic.CheckedChanged += (sender, e) => ApplyStyle();
            tsbClear.Click += (sender, e) => txtText.Clear();
            strip.Items.AddRange(new ToolStripItem[] { tsbBold, tsbItalic, new ToolStripSeparator(), tsbClear });
            Controls.Add(txtText);
            Controls.Add(strip);
        }

        private void ApplyStyle()
        {
            FontStyle style = FontStyle.Regular;
            if (tsbBold.Checked)
            {
                style |= FontStyle.Bold;
            }

            if (tsbItalic.Checked)
            {
                style |= FontStyle.Italic;
            }

            txtText.Font = new Font(txtText.Font, style);
        }
    }
}
