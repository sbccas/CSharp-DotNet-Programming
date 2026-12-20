using System;
using System.Drawing;
using System.Windows.Forms;

namespace KeypadCalculator
{
    public class KeypadForm : Form
    {
        private readonly Button[] _digitButtons = new Button[10];
        private readonly TextBox _display = new TextBox();
        private readonly Label _total = new Label();
        private long _sum;

        public KeypadForm()
        {
            Text = "Adding machine";
            ClientSize = new Size(230, 290);

            _display.Name = "txtDisplay";
            _display.ReadOnly = true;
            _display.TextAlign = HorizontalAlignment.Right;
            _display.SetBounds(15, 15, 200, 25);
            Controls.Add(_display);

            for (int digit = 0; digit < _digitButtons.Length; digit++)
            {
                Button button = new Button();
                button.Name = "btn" + digit;
                button.Text = digit.ToString();
                button.Tag = digit;
                int row = digit == 0 ? 3 : (digit - 1) / 3;
                int column = digit == 0 ? 0 : (digit - 1) % 3;
                button.SetBounds(15 + column * 68, 50 + row * 48, 62, 42);
                button.Click += DigitButton_Click;
                _digitButtons[digit] = button;
                Controls.Add(button);
            }

            AddCommandButton("btnAdd", "+", 1, AddButton_Click);
            AddCommandButton("btnClear", "C", 2, ClearButton_Click);

            _total.Name = "lblTotal";
            _total.Text = "Total: 0";
            _total.SetBounds(15, 250, 200, 25);
            Controls.Add(_total);
        }

        private void AddCommandButton(string name, string text, int column, EventHandler handler)
        {
            Button button = new Button();
            button.Name = name;
            button.Text = text;
            button.SetBounds(15 + column * 68, 50 + 3 * 48, 62, 42);
            button.Click += handler;
            Controls.Add(button);
        }

        // One handler for all ten digit buttons.
        private void DigitButton_Click(object? sender, EventArgs e)
        {
            if (sender is Button button && button.Tag is int digit && _display.Text.Length < 9)
            {
                _display.Text += digit;
            }
        }

        private void AddButton_Click(object? sender, EventArgs e)
        {
            if (int.TryParse(_display.Text, out int number))
            {
                _sum += number;
            }
            _display.Clear();
            _total.Text = "Total: " + _sum;
        }

        private void ClearButton_Click(object? sender, EventArgs e)
        {
            _sum = 0;
            _display.Clear();
            _total.Text = "Total: 0";
        }
    }
}
