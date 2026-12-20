using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace ColourPaletteInAFlowPanel
{
    public class MainForm : Form
    {
        private readonly FlowLayoutPanel flow = new FlowLayoutPanel { Name = "flow", Location = new Point(12, 12), Size = new Size(150, 100), BorderStyle = BorderStyle.FixedSingle };
        private readonly CheckBox chkColumns = new CheckBox { Name = "chkColumns", Text = "Fill in columns", Location = new Point(12, 118), AutoSize = true };
        private readonly Label lblPicked = new Label { Name = "lblPicked", Location = new Point(174, 12), Size = new Size(110, 40), Text = "Pick a colour", TextAlign = ContentAlignment.MiddleCenter };

        public MainForm()
        {
            Text = "Palette";
            ClientSize = new Size(296, 144);
            foreach (Color colour in new[] { Color.Crimson, Color.DarkOrange, Color.Gold, Color.ForestGreen, Color.RoyalBlue, Color.Indigo, Color.Violet, Color.Gray })
            {
                Button swatch = new Button { Name = "sw" + colour.Name, BackColor = colour, Size = new Size(30, 30), FlatStyle = FlatStyle.Flat, AccessibleName = colour.Name };
                swatch.Click += (sender, e) =>
                {
                    lblPicked.BackColor = swatch.BackColor;
                    lblPicked.Text = swatch.AccessibleName;
                };
                flow.Controls.Add(swatch);
            }

            chkColumns.CheckedChanged += (sender, e) => flow.FlowDirection = chkColumns.Checked ? FlowDirection.TopDown : FlowDirection.LeftToRight;
            Controls.AddRange(new Control[] { flow, chkColumns, lblPicked });
        }
    }
}
