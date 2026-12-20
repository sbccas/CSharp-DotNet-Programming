using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace AgeCalculatorWithDateTimePicker
{
    public class MainForm : Form
    {
        private readonly DateTimePicker dtpBirth = new DateTimePicker { Name = "dtpBirth", Location = new Point(100, 12), Width = 140, Format = DateTimePickerFormat.Short };
        private readonly DateTimePicker dtpOn = new DateTimePicker { Name = "dtpOn", Location = new Point(100, 44), Width = 140, Format = DateTimePickerFormat.Short };
        private readonly Label lblResult = new Label { Name = "lblResult", Location = new Point(12, 118), AutoSize = true };

        public MainForm()
        {
            Text = "Age calculator";
            ClientSize = new Size(260, 146);
            dtpBirth.Value = new DateTime(2006, 3, 15);
            dtpOn.Value = new DateTime(2026, 3, 14);
            Button btnCalculate = new Button { Name = "btnCalculate", Text = "Calculate", Location = new Point(100, 80) };
            btnCalculate.Click += btnCalculate_Click;
            Controls.Add(new Label { Text = "Born on", Location = new Point(12, 15), AutoSize = true });
            Controls.Add(new Label { Text = "Age on", Location = new Point(12, 47), AutoSize = true });
            Controls.AddRange(new Control[] { dtpBirth, dtpOn, btnCalculate, lblResult });
        }

        private void btnCalculate_Click(object? sender, EventArgs e)
        {
            DateTime birth = dtpBirth.Value.Date, on = dtpOn.Value.Date;
            if (birth > on)
            {
                lblResult.Text = "The birth date is after the chosen date.";
                return;
            }

            int years = on.Year - birth.Year;
            if (birth.AddYears(years) > on)
            {
                years--;
            }

            lblResult.Text = $"Age: {years} completed years";
        }
    }
}
