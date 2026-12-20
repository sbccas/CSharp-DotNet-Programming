using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace TemperatureConverterWithRadioButtons
{
    public class MainForm : Form
    {
        private readonly TextBox txtValue = new TextBox { Name = "txtValue", Location = new Point(12, 12), Width = 120 };
        private readonly RadioButton radToF = new RadioButton { Name = "radToF", Text = "Celsius to Fahrenheit", Location = new Point(12, 44), AutoSize = true, Checked = true };
        private readonly RadioButton radToC = new RadioButton { Name = "radToC", Text = "Fahrenheit to Celsius", Location = new Point(12, 68), AutoSize = true };
        private readonly Label lblResult = new Label { Name = "lblResult", Location = new Point(12, 132), AutoSize = true };

        public MainForm()
        {
            Text = "Temperature converter";
            ClientSize = new Size(260, 160);
            Button btnConvert = new Button { Name = "btnConvert", Text = "Convert", Location = new Point(12, 98) };
            btnConvert.Click += (sender, e) => ConvertValue();
            radToF.CheckedChanged += (sender, e) =>
            {
                if (txtValue.TextLength > 0)
                {
                    ConvertValue();
                }
            };
            Controls.AddRange(new Control[] { txtValue, radToF, radToC, btnConvert, lblResult });
        }

        private void ConvertValue()
        {
            if (!double.TryParse(txtValue.Text, out double value))
            {
                lblResult.Text = "Enter a temperature.";
                return;
            }

            lblResult.Text = radToF.Checked ? $"{value * 9 / 5 + 32:F1} F" : $"{(value - 32) * 5 / 9:F1} C";
        }
    }
}
