using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace ScrollBarDemo
{
    public class MainForm : Form
    {
        private readonly HScrollBar hsbRed = NewBar("hsbRed", 15);
        private readonly HScrollBar hsbGreen = NewBar("hsbGreen", 45);
        private readonly HScrollBar hsbBlue = NewBar("hsbBlue", 75);
        private readonly Panel pnlColour = new Panel { Name = "pnlColour", Location = new Point(230, 15), Size = new Size(80, 80), BorderStyle = BorderStyle.FixedSingle };
        private readonly Label lblValue = new Label { Name = "lblValue", Location = new Point(20, 110), AutoSize = true };
        private int userScrolls;

        public MainForm()
        {
            Text = "ScrollBar demo";
            ClientSize = new Size(330, 145);
            foreach (HScrollBar bar in new[] { hsbRed, hsbGreen, hsbBlue })
            {
                bar.ValueChanged += (sender, e) => Mix();
                bar.Scroll += (sender, e) => { userScrolls++; Mix(); };
                Controls.Add(bar);
            }
            Controls.Add(pnlColour);
            Controls.Add(lblValue);
            Mix();
        }

        private static HScrollBar NewBar(string name, int top)
        {
            return new HScrollBar { Name = name, Location = new Point(20, top), Size = new Size(190, 20), Minimum = 0, LargeChange = 10, Maximum = 264, SmallChange = 1, TabStop = true };
        }

        private void Mix()
        {
            Color colour = Color.FromArgb(Math.Min(hsbRed.Value, 255), Math.Min(hsbGreen.Value, 255), Math.Min(hsbBlue.Value, 255));
            pnlColour.BackColor = colour;
            lblValue.Text = "R " + colour.R + "  G " + colour.G + "  B " + colour.B + "  (user scrolls: " + userScrolls + ")";
        }
    }
}
