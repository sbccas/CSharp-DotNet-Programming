using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace ColourMixerWithScrollBars
{
    public class MainForm : Form
    {
        private readonly HScrollBar hsbRed = new HScrollBar { Name = "hsbRed", Location = new Point(60, 12), Width = 200 };
        private readonly HScrollBar hsbGreen = new HScrollBar { Name = "hsbGreen", Location = new Point(60, 42), Width = 200 };
        private readonly HScrollBar hsbBlue = new HScrollBar { Name = "hsbBlue", Location = new Point(60, 72), Width = 200 };
        private readonly Panel pnlColour = new Panel { Name = "pnlColour", Location = new Point(60, 104), Size = new Size(200, 50), BorderStyle = BorderStyle.FixedSingle };
        private readonly Label lblValue = new Label { Name = "lblValue", Location = new Point(60, 162), AutoSize = true };

        public MainForm()
        {
            Text = "Colour mixer";
            ClientSize = new Size(276, 188);
            string[] names = { "Red", "Green", "Blue" };
            HScrollBar[] bars = { hsbRed, hsbGreen, hsbBlue };
            for (int i = 0; i < bars.Length; i++)
            {
                // The user can reach Maximum - LargeChange + 1, so Maximum 264 gives 255.
                bars[i].Maximum = 264;
                bars[i].LargeChange = 10;
                bars[i].ValueChanged += (sender, e) => ShowColour();
                Controls.Add(new Label { Text = names[i], Location = new Point(12, 14 + i * 30), AutoSize = true });
                Controls.Add(bars[i]);
            }

            hsbRed.Value = 40;
            Controls.Add(pnlColour);
            Controls.Add(lblValue);
            ShowColour();
        }

        private void ShowColour()
        {
            int r = Math.Min(hsbRed.Value, 255), g = Math.Min(hsbGreen.Value, 255), b = Math.Min(hsbBlue.Value, 255);
            pnlColour.BackColor = Color.FromArgb(r, g, b);
            lblValue.Text = $"RGB({r}, {g}, {b})  #{r:X2}{g:X2}{b:X2}";
        }
    }
}
