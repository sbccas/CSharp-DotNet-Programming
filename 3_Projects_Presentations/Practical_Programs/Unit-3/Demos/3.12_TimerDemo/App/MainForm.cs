using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace TimerDemo
{
    public class MainForm : Form
    {
        private readonly System.Windows.Forms.Timer tmrCountdown = new System.Windows.Forms.Timer { Interval = 1000 };
        private readonly TextBox txtSeconds = new TextBox { Name = "txtSeconds", Location = new Point(90, 17), Width = 60, Text = "10" };
        private readonly ProgressBar prgDone = new ProgressBar { Name = "prgDone", Location = new Point(20, 90), Size = new Size(260, 22) };
        private readonly Label lblRemaining = new Label { Name = "lblRemaining", Location = new Point(20, 125), AutoSize = true, Text = "Ready" };
        private int remaining;

        /// <summary>Milliseconds between ticks. The automated check shortens it.</summary>
        [System.ComponentModel.DesignerSerializationVisibility(System.ComponentModel.DesignerSerializationVisibility.Hidden)]
        public int TickInterval
        {
            get => tmrCountdown.Interval;
            set => tmrCountdown.Interval = value;
        }

        public MainForm()
        {
            Text = "Timer demo";
            ClientSize = new Size(300, 160);
            Button btnStart = new Button { Name = "btnStart", Text = "Start", Location = new Point(20, 52) };
            Button btnStop = new Button { Name = "btnStop", Text = "Stop", Location = new Point(110, 52) };
            btnStart.Click += BtnStart_Click;
            btnStop.Click += (sender, e) =>
            {
                tmrCountdown.Stop();
                lblRemaining.Text = "Stopped at " + remaining;
            };
            tmrCountdown.Tick += TmrCountdown_Tick;
            FormClosed += (sender, e) => tmrCountdown.Dispose();
            Controls.Add(new Label { Text = "Seconds:", Location = new Point(20, 20), AutoSize = true });
            Controls.AddRange(new Control[] { txtSeconds, btnStart, btnStop, prgDone, lblRemaining });
        }

        private void BtnStart_Click(object? sender, EventArgs e)
        {
            if (!int.TryParse(txtSeconds.Text, out int seconds) || seconds < 1 || seconds > 3600)
            {
                lblRemaining.Text = "Enter 1 to 3600 seconds";
                return;
            }
            remaining = seconds;
            prgDone.Maximum = seconds;
            prgDone.Value = 0;
            lblRemaining.Text = "Remaining: " + remaining;
            tmrCountdown.Start();
        }

        private void TmrCountdown_Tick(object? sender, EventArgs e)
        {
            remaining--;
            prgDone.Value = prgDone.Maximum - remaining;
            lblRemaining.Text = "Remaining: " + remaining;
            if (remaining == 0)
            {
                tmrCountdown.Stop();
                lblRemaining.Text = "Time is up";
            }
        }
    }
}
