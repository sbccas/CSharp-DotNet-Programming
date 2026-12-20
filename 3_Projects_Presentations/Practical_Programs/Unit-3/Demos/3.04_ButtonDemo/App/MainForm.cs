using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace ButtonDemo
{
    public class MainForm : Form
    {
        private readonly Button btnAdd = new Button { Name = "btnAdd", Text = "&Add", Location = new Point(20, 60) };
        private readonly Button btnSubtract = new Button { Name = "btnSubtract", Text = "&Subtract", Location = new Point(110, 60) };
        private readonly Button btnReset = new Button { Name = "btnReset", Text = "&Reset", Location = new Point(200, 60) };
        private readonly Label lblCount = new Label { Name = "lblCount", Location = new Point(20, 20), AutoSize = true, Font = new Font("Segoe UI", 12, FontStyle.Bold) };
        private int count;

        public MainForm()
        {
            Text = "Button demo";
            ClientSize = new Size(300, 110);
            btnAdd.Click += Counter_Click;
            btnSubtract.Click += Counter_Click;
            btnReset.Click += Counter_Click;
            Controls.AddRange(new Control[] { lblCount, btnAdd, btnSubtract, btnReset });
            ShowCount();
        }

        private void Counter_Click(object? sender, EventArgs e)
        {
            if (sender == btnAdd) { count++; }
            else if (sender == btnSubtract) { count--; }
            else { count = 0; }
            ShowCount();
        }

        private void ShowCount()
        {
            lblCount.Text = "Count: " + count;
            btnSubtract.Enabled = count > 0;   // the counter never goes below zero
        }
    }
}
