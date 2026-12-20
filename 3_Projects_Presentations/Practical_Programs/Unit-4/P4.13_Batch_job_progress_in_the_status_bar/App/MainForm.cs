using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace BatchJobProgressInTheStatusBar
{
    public class MainForm : Form
    {
        private readonly ListBox lstFiles = new ListBox { Name = "lstFiles", Location = new Point(12, 12), Size = new Size(200, 70) };
        private readonly Button btnStart = new Button { Name = "btnStart", Text = "Start", Location = new Point(220, 12) };
        private readonly ToolStripStatusLabel lblState = new ToolStripStatusLabel { Name = "lblState", Text = "Ready" };
        private readonly ToolStripProgressBar prgJob = new ToolStripProgressBar { Name = "prgJob" };
        private readonly System.Windows.Forms.Timer timer = new System.Windows.Forms.Timer { Interval = 40 };
        private int done;

        public MainForm()
        {
            Text = "Batch job";
            ClientSize = new Size(308, 118);
            lstFiles.Items.AddRange(new object[] { "marks.csv", "notes.txt", "photo.png", "list.txt" });
            StatusStrip status = new StatusStrip { Name = "status" };
            status.Items.AddRange(new ToolStripItem[] { prgJob, lblState });
            btnStart.Click += (sender, e) =>
            {
                done = 0;
                prgJob.Maximum = lstFiles.Items.Count;
                prgJob.Value = 0;
                btnStart.Enabled = false;
                lblState.Text = "Working";
                timer.Start();
            };
            timer.Tick += (sender, e) =>
            {
                lstFiles.SelectedIndex = done;
                done++;
                prgJob.Value = done;
                lblState.Text = $"{done} of {prgJob.Maximum}: {lstFiles.SelectedItem}";
                if (done == prgJob.Maximum)
                {
                    timer.Stop();
                    btnStart.Enabled = true;
                }
            };
            FormClosed += (sender, e) => timer.Dispose();
            Controls.AddRange(new Control[] { lstFiles, btnStart, status });
        }
    }
}
