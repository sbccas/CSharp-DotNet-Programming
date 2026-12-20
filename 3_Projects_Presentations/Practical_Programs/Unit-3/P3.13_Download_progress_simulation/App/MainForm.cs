using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace DownloadProgressSimulation
{
    public class MainForm : Form
    {
        private readonly ProgressBar prgTask = new ProgressBar { Name = "prgTask", Location = new Point(12, 12), Width = 260 };
        private readonly Label lblPercent = new Label { Name = "lblPercent", Location = new Point(12, 42), AutoSize = true, Text = "0%" };
        private readonly System.Windows.Forms.Timer timer = new System.Windows.Forms.Timer { Interval = 30 };

        public MainForm()
        {
            Text = "Progress";
            ClientSize = new Size(284, 110);
            Button btnStart = new Button { Name = "btnStart", Text = "Start", Location = new Point(12, 70) };
            Button btnPause = new Button { Name = "btnPause", Text = "Pause", Location = new Point(105, 70) };
            Button btnReset = new Button { Name = "btnReset", Text = "Reset", Location = new Point(197, 70) };
            btnStart.Click += (sender, e) => timer.Start();
            btnPause.Click += (sender, e) => timer.Stop();
            btnReset.Click += (sender, e) =>
            {
                timer.Stop();
                prgTask.Value = 0;
                lblPercent.Text = "0%";
            };
            timer.Tick += timer_Tick;
            FormClosed += (sender, e) => timer.Dispose();
            Controls.AddRange(new Control[] { prgTask, lblPercent, btnStart, btnPause, btnReset });
        }

        private void timer_Tick(object? sender, EventArgs e)
        {
            prgTask.Value = Math.Min(prgTask.Value + 10, prgTask.Maximum);
            lblPercent.Text = $"{prgTask.Value}%";
            if (prgTask.Value == prgTask.Maximum)
            {
                timer.Stop();
                lblPercent.Text = "Done";
            }
        }
    }
}
