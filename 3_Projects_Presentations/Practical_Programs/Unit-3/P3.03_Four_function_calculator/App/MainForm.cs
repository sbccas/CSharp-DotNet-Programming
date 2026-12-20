using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace FourFunctionCalculator
{
    public class MainForm : Form
    {
        private readonly TextBox txtFirst = new TextBox { Name = "txtFirst", Location = new Point(12, 12), Width = 100 };
        private readonly TextBox txtSecond = new TextBox { Name = "txtSecond", Location = new Point(124, 12), Width = 100 };
        private readonly Label lblResult = new Label { Name = "lblResult", Location = new Point(12, 80), AutoSize = true };

        public MainForm()
        {
            Text = "Calculator";
            ClientSize = new Size(236, 110);
            string[] names = { "btnAdd", "btnSubtract", "btnMultiply", "btnDivide" };
            string[] signs = { "+", "-", "*", "/" };
            for (int i = 0; i < 4; i++)
            {
                Button button = new Button { Name = names[i], Text = signs[i], Location = new Point(12 + i * 54, 44), Width = 48 };
                button.Click += Operator_Click;
                Controls.Add(button);
            }

            Controls.AddRange(new Control[] { txtFirst, txtSecond, lblResult });
        }

        private void Operator_Click(object? sender, EventArgs e)
        {
            if (!decimal.TryParse(txtFirst.Text, out decimal a) || !decimal.TryParse(txtSecond.Text, out decimal b))
            {
                lblResult.Text = "Enter two numbers.";
                return;
            }

            string sign = ((Button)sender!).Text;
            if (sign == "/" && b == 0)
            {
                lblResult.Text = "Cannot divide by zero.";
                return;
            }

            decimal result = sign switch { "+" => a + b, "-" => a - b, "*" => a * b, _ => a / b };
            lblResult.Text = $"Result: {result}";
        }
    }
}
