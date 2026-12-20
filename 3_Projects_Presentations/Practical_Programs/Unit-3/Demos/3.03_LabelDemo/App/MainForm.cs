using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace LabelDemo
{
    public class MainForm : Form
    {
        private readonly Label lblResult = new Label { Name = "lblResult", Location = new Point(20, 100), Size = new Size(290, 40), BorderStyle = BorderStyle.FixedSingle, TextAlign = ContentAlignment.MiddleCenter, Text = "No roll number yet" };

        public MainForm()
        {
            Text = "Label demo";
            ClientSize = new Size(330, 160);

            Label lblTitle = new Label { Name = "lblTitle", Text = "Library card", Location = new Point(20, 10), AutoSize = true, Font = new Font("Segoe UI", 14, FontStyle.Bold) };
            Label lblRoll = new Label { Name = "lblRoll", Text = "&Roll number:", Location = new Point(20, 55), AutoSize = true, TabIndex = 0 };
            TextBox txtRoll = new TextBox { Name = "txtRoll", Location = new Point(115, 52), Width = 100, TabIndex = 1 };
            Button btnShow = new Button { Name = "btnShow", Text = "Show", Location = new Point(230, 50), TabIndex = 2 };

            btnShow.Click += (sender, e) =>
            {
                bool valid = int.TryParse(txtRoll.Text, out int roll) && roll > 0;
                lblResult.ForeColor = valid ? Color.DarkGreen : Color.DarkRed;
                lblResult.Text = valid ? "Card issued to roll number " + roll : "Error: enter a positive number";
            };

            Controls.AddRange(new Control[] { lblTitle, lblRoll, txtRoll, btnShow, lblResult });
        }
    }
}
