using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace KeypadCalculatorWithTableLayoutPanel
{
    public class MainForm : Form
    {
        private readonly Label lblDisplay = new Label { Name = "lblDisplay", Dock = DockStyle.Top, Height = 34, Text = "0", TextAlign = ContentAlignment.MiddleRight, Font = new Font("Consolas", 16), BorderStyle = BorderStyle.FixedSingle };
        private readonly TableLayoutPanel table = new TableLayoutPanel { Name = "table", Dock = DockStyle.Fill, ColumnCount = 4, RowCount = 4 };
        private long total;
        private string pending = "+";
        private bool fresh = true;

        public MainForm()
        {
            Text = "Keypad";
            ClientSize = new Size(220, 210);
            for (int i = 0; i < 4; i++)
            {
                table.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 25));
                table.RowStyles.Add(new RowStyle(SizeType.Percent, 25));
            }

            string[] keys = { "7", "8", "9", "*", "4", "5", "6", "-", "1", "2", "3", "+", "C", "0", "=" };
            string[] names = { "k7", "k8", "k9", "kTimes", "k4", "k5", "k6", "kMinus", "k1", "k2", "k3", "kPlus", "kClear", "k0", "kEquals" };
            for (int i = 0; i < keys.Length; i++)
            {
                Button key = new Button { Name = names[i], Text = keys[i], Dock = DockStyle.Fill };
                key.Click += Key_Click;
                table.Controls.Add(key, i % 4, i / 4);
            }

            Controls.Add(table);
            Controls.Add(lblDisplay);
        }

        private void Key_Click(object? sender, EventArgs e)
        {
            string key = ((Button)sender!).Text;
            if (char.IsDigit(key[0]))
            {
                if (fresh || lblDisplay.Text == "0") lblDisplay.Text = key;
                else if (lblDisplay.Text.Length < 9) lblDisplay.Text += key;
                fresh = false;
            }
            else if (key == "C")
            {
                total = 0;
                pending = "+";
                fresh = true;
                lblDisplay.Text = "0";
            }
            else
            {
                if (!fresh)
                {
                    long value = long.Parse(lblDisplay.Text);
                    total = pending switch { "+" => total + value, "-" => total - value, "*" => total * value, _ => value };
                    lblDisplay.Text = total.ToString();
                }

                pending = key;
                fresh = true;
            }
        }
    }
}
