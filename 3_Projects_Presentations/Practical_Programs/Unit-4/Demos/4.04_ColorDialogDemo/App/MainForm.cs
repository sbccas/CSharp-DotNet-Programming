using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace ColorDialogDemo
{
    public class MainForm : Form
    {
        private readonly Panel pnlPreview = new Panel { Name = "pnlPreview", Location = new Point(12, 12), Size = new Size(296, 80), BackColor = Color.White, BorderStyle = BorderStyle.FixedSingle };
        private readonly Label lblSample = new Label { Name = "lblSample", AutoSize = true, Location = new Point(12, 28), Text = "Sample text" };
        private readonly Label lblValue = new Label { Name = "lblValue", Location = new Point(12, 136), Size = new Size(296, 20), Text = "R 255, G 255, B 255" };

        public MainForm()
        {
            Text = "ColorDialog demo";
            ClientSize = new Size(320, 168);
            Button btnColor = new Button { Name = "btnColor", Text = "&Colour...", Location = new Point(12, 100) };
            btnColor.Click += btnColor_Click;
            pnlPreview.Controls.Add(lblSample);
            Controls.AddRange(new Control[] { pnlPreview, btnColor, lblValue });
        }

        private void btnColor_Click(object? sender, EventArgs e)
        {
            using ColorDialog dialog = new ColorDialog { Color = pnlPreview.BackColor, FullOpen = true };
            if (dialog.ShowDialog(this) == DialogResult.OK)
            {
                ApplyColor(dialog.Color);
            }
        }

        public void ApplyColor(Color color)
        {
            pnlPreview.BackColor = color;
            // A common estimate of perceived brightness, from 0 to 255.
            double brightness = 0.299 * color.R + 0.587 * color.G + 0.114 * color.B;
            lblSample.ForeColor = brightness < 128 ? Color.White : Color.Black;
            lblValue.Text = $"R {color.R}, G {color.G}, B {color.B}";
        }
    }
}
