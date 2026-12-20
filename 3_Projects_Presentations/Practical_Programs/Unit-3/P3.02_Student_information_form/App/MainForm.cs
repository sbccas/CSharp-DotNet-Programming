using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace StudentInformationForm
{
    public class MainForm : Form
    {
        private readonly TextBox txtRoll = new TextBox { Name = "txtRoll", Location = new Point(90, 12), Width = 160 };
        private readonly TextBox txtName = new TextBox { Name = "txtName", Location = new Point(90, 44), Width = 160 };
        private readonly TextBox txtCity = new TextBox { Name = "txtCity", Location = new Point(90, 76), Width = 160 };
        private readonly Label lblResult = new Label { Name = "lblResult", Location = new Point(12, 146), Size = new Size(240, 56) };

        public MainForm()
        {
            Text = "Student information";
            ClientSize = new Size(264, 210);
            Button btnShow = new Button { Name = "btnShow", Text = "Show", Location = new Point(90, 110) };
            btnShow.Click += btnShow_Click;
            string[] captions = { "Roll no.", "Name", "City" };
            for (int i = 0; i < captions.Length; i++)
            {
                Controls.Add(new Label { Text = captions[i], Location = new Point(12, 15 + i * 32), AutoSize = true });
            }

            Controls.AddRange(new Control[] { txtRoll, txtName, txtCity, btnShow, lblResult });
        }

        private void btnShow_Click(object? sender, EventArgs e)
        {
            if (!int.TryParse(txtRoll.Text, out int roll) || roll <= 0)
            {
                Reject(txtRoll, "Enter a positive roll number.");
            }
            else if (txtName.Text.Trim().Length == 0)
            {
                Reject(txtName, "Enter the name.");
            }
            else if (txtCity.Text.Trim().Length == 0)
            {
                Reject(txtCity, "Enter the city.");
            }
            else
            {
                lblResult.Text = $"Roll {roll}\n{txtName.Text.Trim()}\n{txtCity.Text.Trim()}";
            }
        }

        private void Reject(TextBox box, string message)
        {
            lblResult.Text = message;
            box.Focus();
            box.SelectAll();
        }
    }
}
