using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace KeypadWithASharedEventHandler
{
    public class MainForm : Form
    {
        private readonly TextBox txtNumber = new TextBox { Name = "txtNumber", Location = new Point(12, 12), Width = 156, ReadOnly = true, MaxLength = 10 };

        public MainForm()
        {
            Text = "Keypad";
            ClientSize = new Size(180, 190);
            for (int digit = 0; digit <= 9; digit++)
            {
                int cell = digit == 0 ? 9 : digit - 1;
                Button key = new Button { Name = "btn" + digit, Text = digit.ToString(), Size = new Size(48, 30), Location = new Point(12 + cell % 3 * 54, 44 + cell / 3 * 34) };
                key.Click += Digit_Click;
                Controls.Add(key);
            }

            Button btnDelete = new Button { Name = "btnDelete", Text = "Del", Size = new Size(48, 30), Location = new Point(66, 146) };
            Button btnClear = new Button { Name = "btnClear", Text = "C", Size = new Size(48, 30), Location = new Point(120, 146) };
            btnDelete.Click += (sender, e) =>
            {
                if (txtNumber.TextLength > 0)
                {
                    txtNumber.Text = txtNumber.Text.Substring(0, txtNumber.TextLength - 1);
                }
            };
            btnClear.Click += (sender, e) => txtNumber.Clear();
            Controls.AddRange(new Control[] { txtNumber, btnDelete, btnClear });
        }

        private void Digit_Click(object? sender, EventArgs e)
        {
            if (txtNumber.TextLength < txtNumber.MaxLength)
            {
                txtNumber.Text += ((Button)sender!).Text;
            }
        }
    }
}
