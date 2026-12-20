using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace ShowAndHideASettingsPanel
{
    public class MainForm : Form
    {
        private readonly Panel pnlSettings = new Panel { Name = "pnlSettings", Dock = DockStyle.Right, Width = 170, BorderStyle = BorderStyle.FixedSingle, Visible = false };
        private readonly Button btnSettings = new Button { Name = "btnSettings", Text = "Settings >>", Location = new Point(12, 12), Width = 100 };

        public MainForm()
        {
            Text = "Study timer";
            ClientSize = new Size(220, 140);
            CheckBox chkReminder = new CheckBox { Name = "chkReminder", Text = "Remind me", Location = new Point(10, 10), AutoSize = true };
            GroupBox grpReminder = new GroupBox { Name = "grpReminder", Text = "Reminder", Location = new Point(10, 40), Size = new Size(145, 70), Enabled = false };
            grpReminder.Controls.Add(new NumericUpDown { Name = "numMinutes", Location = new Point(10, 28), Width = 60, Minimum = 5, Maximum = 120, Value = 25 });
            chkReminder.CheckedChanged += (sender, e) => grpReminder.Enabled = chkReminder.Checked;
            pnlSettings.Controls.Add(chkReminder);
            pnlSettings.Controls.Add(grpReminder);
            btnSettings.Click += (sender, e) =>
            {
                bool open = !pnlSettings.Visible;
                ClientSize = new Size(open ? ClientSize.Width + pnlSettings.Width : ClientSize.Width - pnlSettings.Width, ClientSize.Height);
                pnlSettings.Visible = open;
                btnSettings.Text = open ? "<< Settings" : "Settings >>";
            };
            Controls.Add(btnSettings);
            Controls.Add(pnlSettings);
        }
    }
}
