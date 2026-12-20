using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace RadioButtonDemo
{
    public class MainForm : Form
    {
        private readonly Label lblSummary = new Label { Name = "lblSummary", Location = new Point(20, 140), AutoSize = true };
        private string mode = "Cash";
        private string when = "Now";
        private int changes;

        public MainForm()
        {
            Text = "RadioButton demo";
            ClientSize = new Size(340, 175);
            GroupBox grpMode = new GroupBox { Name = "grpMode", Text = "Payment mode", Location = new Point(20, 15), Size = new Size(145, 115) };
            GroupBox grpWhen = new GroupBox { Name = "grpWhen", Text = "When", Location = new Point(180, 15), Size = new Size(140, 115) };

            string[] modes = { "Cash", "UPI", "Card" };
            for (int i = 0; i < modes.Length; i++)
            {
                RadioButton radio = new RadioButton { Name = "rad" + modes[i], Text = modes[i], Location = new Point(15, 25 + i * 28), AutoSize = true, Checked = i == 0 };
                radio.CheckedChanged += Mode_CheckedChanged;
                grpMode.Controls.Add(radio);
            }
            string[] times = { "Now", "Later" };
            for (int i = 0; i < times.Length; i++)
            {
                RadioButton radio = new RadioButton { Name = "rad" + times[i], Text = times[i], Location = new Point(15, 25 + i * 28), AutoSize = true, Checked = i == 0 };
                radio.CheckedChanged += (sender, e) =>
                {
                    RadioButton chosen = (RadioButton)sender!;
                    if (chosen.Checked) { when = chosen.Text; ShowSummary(); }
                };
                grpWhen.Controls.Add(radio);
            }
            Controls.AddRange(new Control[] { grpMode, grpWhen, lblSummary });
            ShowSummary();
        }

        private void Mode_CheckedChanged(object? sender, EventArgs e)
        {
            changes++;
            RadioButton radio = (RadioButton)sender!;
            if (radio.Checked)
            {
                mode = radio.Text;
                ShowSummary();
            }
        }

        private void ShowSummary()
        {
            lblSummary.Text = "Pay by " + mode + ", " + when.ToLower() + " (mode events: " + changes + ")";
        }
    }
}
