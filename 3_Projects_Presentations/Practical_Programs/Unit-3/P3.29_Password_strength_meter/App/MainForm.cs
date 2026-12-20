using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace PasswordStrengthMeter
{
    public class MainForm : Form
    {
        private readonly TextBox txtPass = new TextBox { Name = "txtPass", Location = new Point(12, 12), Width = 180, UseSystemPasswordChar = true };
        private readonly CheckBox chkShow = new CheckBox { Name = "chkShow", Text = "Show", Location = new Point(198, 13), AutoSize = true };
        private readonly ProgressBar prgStrength = new ProgressBar { Name = "prgStrength", Location = new Point(12, 46), Width = 236, Maximum = 4 };
        private readonly Label lblVerdict = new Label { Name = "lblVerdict", Location = new Point(12, 76), AutoSize = true };

        public MainForm()
        {
            Text = "Password strength";
            ClientSize = new Size(264, 104);
            txtPass.TextChanged += (sender, e) => Rate();
            chkShow.CheckedChanged += (sender, e) => txtPass.UseSystemPasswordChar = !chkShow.Checked;
            Controls.AddRange(new Control[] { txtPass, chkShow, prgStrength, lblVerdict });
            Rate();
        }

        private void Rate()
        {
            string text = txtPass.Text;
            int points = 0;
            if (text.Length >= 8) points++;
            if (text.Any(char.IsUpper)) points++;
            if (text.Any(char.IsDigit)) points++;
            if (text.Any(c => !char.IsLetterOrDigit(c))) points++;
            prgStrength.Value = points;
            lblVerdict.Text = text.Length == 0 ? "Type a password." : points <= 1 ? "Weak" : points <= 3 ? "Fair" : "Strong";
        }
    }
}
