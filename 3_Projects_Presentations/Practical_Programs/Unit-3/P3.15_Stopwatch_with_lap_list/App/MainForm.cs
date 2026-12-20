using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace StopwatchWithLapList
{
    public class MainForm : Form
    {
        private readonly Label lblTime = new Label { Name = "lblTime", Location = new Point(12, 10), AutoSize = true, Font = new Font("Consolas", 20), Text = "00:00.0" };
        private readonly ListBox lstLaps = new ListBox { Name = "lstLaps", Location = new Point(12, 52), Size = new Size(240, 90) };
        private readonly Button btnStartStop = new Button { Name = "btnStartStop", Text = "Start", Location = new Point(12, 150) };
        private readonly Button btnLap = new Button { Name = "btnLap", Text = "Lap", Location = new Point(95, 150), Enabled = false };
        private readonly System.Diagnostics.Stopwatch watch = new System.Diagnostics.Stopwatch();
        private readonly System.Windows.Forms.Timer timer = new System.Windows.Forms.Timer { Interval = 100 };

        public MainForm()
        {
            Text = "Stopwatch";
            ClientSize = new Size(264, 186);
            Button btnReset = new Button { Name = "btnReset", Text = "Reset", Location = new Point(178, 150) };
            timer.Tick += (sender, e) => lblTime.Text = Format(watch.Elapsed);
            btnStartStop.Click += (sender, e) => Toggle();
            btnLap.Click += (sender, e) => lstLaps.Items.Add($"Lap {lstLaps.Items.Count + 1}: {Format(watch.Elapsed)}");
            btnReset.Click += (sender, e) =>
            {
                if (watch.IsRunning)
                {
                    Toggle();
                }

                watch.Reset();
                lstLaps.Items.Clear();
                lblTime.Text = Format(watch.Elapsed);
            };
            FormClosed += (sender, e) => timer.Dispose();
            Controls.AddRange(new Control[] { lblTime, lstLaps, btnStartStop, btnLap, btnReset });
        }

        private static string Format(TimeSpan time) => $"{(int)time.TotalMinutes:00}:{time.Seconds:00}.{time.Milliseconds / 100}";

        private void Toggle()
        {
            if (watch.IsRunning)
            {
                watch.Stop();
                timer.Stop();
                lblTime.Text = Format(watch.Elapsed);
            }
            else
            {
                watch.Start();
                timer.Start();
            }

            btnStartStop.Text = watch.IsRunning ? "Stop" : "Start";
            btnLap.Enabled = watch.IsRunning;
        }
    }
}
