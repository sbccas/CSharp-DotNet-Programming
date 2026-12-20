using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace TextBoxDemo
{
    public class MainForm : Form
    {
        private readonly TextBox txtName = new TextBox { Name = "txtName", Location = new Point(110, 17), Width = 200, MaxLength = 30, PlaceholderText = "Full name" };
        private readonly TextBox txtPass = new TextBox { Name = "txtPass", Location = new Point(110, 52), Width = 200, UseSystemPasswordChar = true };
        private readonly TextBox txtAge = new TextBox { Name = "txtAge", Location = new Point(110, 87), Width = 60, MaxLength = 2 };
        private readonly TextBox txtAddress = new TextBox { Name = "txtAddress", Location = new Point(110, 122), Size = new Size(200, 60), Multiline = true, ScrollBars = ScrollBars.Vertical };
        private readonly Label lblCount = new Label { Name = "lblCount", Location = new Point(110, 190), AutoSize = true, Text = "0 characters in name" };
        private readonly Label lblResult = new Label { Name = "lblResult", Location = new Point(20, 245), AutoSize = true };

        public MainForm()
        {
            Text = "TextBox demo";
            ClientSize = new Size(330, 275);

            string[] captions = { "Name:", "Password:", "Age:", "Address:" };
            for (int i = 0; i < captions.Length; i++)
            {
                Controls.Add(new Label { Text = captions[i], Location = new Point(20, 20 + i * 35), AutoSize = true });
            }

            Button btnCheck = new Button { Name = "btnCheck", Text = "Check", Location = new Point(110, 212) };
            btnCheck.Click += BtnCheck_Click;
            txtName.TextChanged += (sender, e) => lblCount.Text = txtName.TextLength + " characters in name";
            txtAge.KeyPress += TxtAge_KeyPress;

            Controls.AddRange(new Control[] { txtName, txtPass, txtAge, txtAddress, lblCount, btnCheck, lblResult });
        }

        // Allow only digits and control keys such as Backspace.
        private void TxtAge_KeyPress(object? sender, KeyPressEventArgs e)
        {
            if (!char.IsDigit(e.KeyChar) && !char.IsControl(e.KeyChar))
            {
                e.Handled = true;
            }
        }

        private void BtnCheck_Click(object? sender, EventArgs e)
        {
            if (txtName.Text.Trim().Length == 0)
            {
                lblResult.Text = "Name is required";
                txtName.Focus();
            }
            else if (txtPass.Text.Length < 6)
            {
                lblResult.Text = "Password needs 6 or more characters";
                txtPass.Focus();
            }
            else if (!int.TryParse(txtAge.Text, out int age) || age < 15 || age > 60)
            {
                lblResult.Text = "Age must be from 15 to 60";
                txtAge.Focus();
            }
            else
            {
                lblResult.Text = "Accepted: " + txtName.Text.Trim() + ", age " + age;
            }
        }
    }
}
