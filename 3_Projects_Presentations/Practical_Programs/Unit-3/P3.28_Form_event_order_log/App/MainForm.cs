using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace FormEventOrderLog
{
    public class MainForm : Form
    {
        private readonly ListBox lstEvents = new ListBox { Name = "lstEvents", Location = new Point(12, 12), Size = new Size(230, 90) };
        private readonly CheckBox chkUnsaved = new CheckBox { Name = "chkUnsaved", Text = "Unsaved work", Location = new Point(12, 110), AutoSize = true, Checked = true };

        public MainForm()
        {
            Text = "Event log";
            ClientSize = new Size(256, 172);
            Button btnClose = new Button { Name = "btnClose", Text = "Close", Location = new Point(12, 138) };
            btnClose.Click += (sender, e) => Close();
            HandleCreated += (sender, e) => Log("HandleCreated");
            Load += (sender, e) => Log("Load");
            Shown += (sender, e) => Log("Shown");
            FormClosing += MainForm_FormClosing;
            Controls.AddRange(new Control[] { lstEvents, chkUnsaved, btnClose });
        }

        private void Log(string name)
        {
            if (!lstEvents.Items.Contains(name))
            {
                lstEvents.Items.Add(name);
            }
        }

        private void MainForm_FormClosing(object? sender, FormClosingEventArgs e)
        {
            if (chkUnsaved.Checked)
            {
                e.Cancel = true;
                Log("FormClosing cancelled");
            }
        }
    }
}
