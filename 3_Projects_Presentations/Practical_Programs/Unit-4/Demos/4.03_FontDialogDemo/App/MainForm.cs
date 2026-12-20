using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace FontDialogDemo
{
    public class MainForm : Form
    {
        private readonly TextBox txtSample = new TextBox { Name = "txtSample", Multiline = true, Location = new Point(12, 12), Size = new Size(336, 90), Text = "The quick brown fox", Font = new Font("Segoe UI", 9) };
        private readonly Label lblFont = new Label { Name = "lblFont", Location = new Point(12, 144), Size = new Size(336, 20) };

        public MainForm()
        {
            Text = "FontDialog demo";
            ClientSize = new Size(360, 176);
            Button btnFont = new Button { Name = "btnFont", Text = "&Font...", Location = new Point(12, 110) };
            btnFont.Click += btnFont_Click;
            Controls.AddRange(new Control[] { txtSample, btnFont, lblFont });
            ShowFontName();
        }

        private void btnFont_Click(object? sender, EventArgs e)
        {
            using FontDialog dialog = new FontDialog
            {
                Font = txtSample.Font,
                Color = txtSample.ForeColor,
                ShowColor = true,
                MinSize = 8,
                MaxSize = 36
            };

            if (dialog.ShowDialog(this) == DialogResult.OK)
            {
                ApplyFont(dialog.Font, dialog.Color);
            }
        }

        public void ApplyFont(Font font, Color color)
        {
            txtSample.Font = font;
            txtSample.ForeColor = color;
            ShowFontName();
        }

        private void ShowFontName()
        {
            Font font = txtSample.Font;
            lblFont.Text = $"{font.FontFamily.Name}, {Math.Round(font.SizeInPoints)} pt, {font.Style}";
        }
    }
}
