using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace LoginCheckWithErrorProvider
{
    public class MainForm : Form
    {
        private readonly TextBox txtUser = new TextBox { Name = "txtUser", Location = new Point(90, 12), Width = 140 };
        private readonly TextBox txtPass = new TextBox { Name = "txtPass", Location = new Point(90, 44), Width = 140, UseSystemPasswordChar = true };
        private readonly Button btnSignIn = new Button { Name = "btnSignIn", Text = "Sign in", Location = new Point(90, 78) };
        private readonly Label lblResult = new Label { Name = "lblResult", Location = new Point(12, 116), AutoSize = true };
        private readonly ErrorProvider errors = new ErrorProvider { BlinkStyle = ErrorBlinkStyle.NeverBlink };
        private int failures;

        public MainForm()
        {
            Text = "Sign in (practice)";
            ClientSize = new Size(270, 144);
            AcceptButton = btnSignIn;
            btnSignIn.Click += btnSignIn_Click;
            FormClosed += (sender, e) => errors.Dispose();
            Controls.Add(new Label { Text = "User", Location = new Point(12, 15), AutoSize = true });
            Controls.Add(new Label { Text = "Password", Location = new Point(12, 47), AutoSize = true });
            Controls.AddRange(new Control[] { txtUser, txtPass, btnSignIn, lblResult });
        }

        private void btnSignIn_Click(object? sender, EventArgs e)
        {
            errors.SetError(txtUser, txtUser.TextLength == 0 ? "Enter the user name." : "");
            errors.SetError(txtPass, txtPass.TextLength == 0 ? "Enter the password." : "");
            if (txtUser.TextLength == 0 || txtPass.TextLength == 0)
            {
                return;
            }

            if (txtUser.Text == "demo" && txtPass.Text == "pass123")
            {
                lblResult.Text = "Welcome, demo.";
                failures = 0;
                return;
            }

            failures++;
            txtPass.Clear();
            btnSignIn.Enabled = failures < 3;
            lblResult.Text = failures < 3 ? $"Wrong details. Attempts left: {3 - failures}" : "Locked after three attempts.";
        }
    }
}
