using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace CertificateNameStyler
{
    public class MainForm : Form
    {
        private readonly Label lblName = new Label { Name = "lblName", Text = "Asha Patel", Location = new Point(12, 12), Size = new Size(276, 50), TextAlign = ContentAlignment.MiddleCenter, BorderStyle = BorderStyle.FixedSingle, Font = new Font("Times New Roman", 18) };
        private readonly Label lblFont = new Label { Name = "lblFont", Location = new Point(12, 108), AutoSize = true };

        public MainForm()
        {
            Text = "Certificate name";
            ClientSize = new Size(300, 134);
            Button btnFont = new Button { Name = "btnFont", Text = "Font...", Location = new Point(12, 72) };
            Button btnReset = new Button { Name = "btnReset", Text = "Reset", Location = new Point(95, 72) };
            btnFont.Click += (sender, e) =>
            {
                using FontDialog dialog = new FontDialog { Font = lblName.Font, MinSize = 10, MaxSize = 28 };
                if (dialog.ShowDialog(this) == DialogResult.OK)
                {
                    Apply(dialog.Font);
                }
            };
            btnReset.Click += (sender, e) => Apply(new Font("Times New Roman", 18));
            Controls.AddRange(new Control[] { lblName, btnFont, btnReset, lblFont });
            Apply(lblName.Font);
        }

        internal void Apply(Font font)
        {
            lblName.Font = font;
            lblFont.Text = $"{font.Name}, {font.Size:0} pt";
        }
    }
}
