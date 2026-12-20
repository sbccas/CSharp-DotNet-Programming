using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace GreetingForm
{
    public class MainForm : Form
    {
        private readonly TextBox txtName = new TextBox { Name = "txtName", Location = new Point(16, 36), Width = 200 };
        private readonly Button btnGreet = new Button { Name = "btnGreet", Text = "Greet", Location = new Point(16, 70) };
        private readonly Label lblResult = new Label { Name = "lblResult", Location = new Point(16, 108), AutoSize = true };

        public MainForm()
        {
            Text = "Greeting";
            ClientSize = new Size(260, 140);
            AcceptButton = btnGreet;
            btnGreet.Click += btnGreet_Click;
            Controls.Add(new Label { Name = "lblPrompt", Text = "Your name", Location = new Point(16, 14), AutoSize = true });
            Controls.AddRange(new Control[] { txtName, btnGreet, lblResult });
        }

        private void btnGreet_Click(object? sender, EventArgs e)
        {
            string name = txtName.Text.Trim();
            lblResult.Text = name.Length == 0 ? "Please type your name." : $"Welcome, {name}!";
        }
    }
}
