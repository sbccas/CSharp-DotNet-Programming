using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace ThemeColourChooser
{
    public class MainForm : Form
    {
        private readonly Panel pnlTheme = new Panel { Name = "pnlTheme", Location = new Point(12, 12), Size = new Size(260, 80), BackColor = Color.White, BorderStyle = BorderStyle.FixedSingle };
        private readonly Label lblSample = new Label { Name = "lblSample", Location = new Point(12, 30), AutoSize = true, Text = "Sample heading" };

        public MainForm()
        {
            Text = "Theme colour";
            ClientSize = new Size(284, 136);
            Button btnColour = new Button { Name = "btnColour", Text = "Choose colour...", Location = new Point(12, 102), Width = 120 };
            btnColour.Click += (sender, e) =>
            {
                using ColorDialog dialog = new ColorDialog { Color = pnlTheme.BackColor, FullOpen = false, AnyColor = true };
                if (dialog.ShowDialog(this) == DialogResult.OK)
                {
                    Apply(dialog.Color);
                }
            };
            pnlTheme.Controls.Add(lblSample);
            Controls.Add(pnlTheme);
            Controls.Add(btnColour);
            Apply(Color.White);
        }

        internal void Apply(Color colour)
        {
            pnlTheme.BackColor = colour;
            double brightness = 0.299 * colour.R + 0.587 * colour.G + 0.114 * colour.B;
            lblSample.ForeColor = brightness > 140 ? Color.Black : Color.White;
            lblSample.Text = $"Sample heading #{colour.R:X2}{colour.G:X2}{colour.B:X2}";
        }
    }
}
