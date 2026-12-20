using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace DigitalClock
{
    public class MainForm : Form
    {
        private readonly Label lblTime = new Label { Name = "lblTime", Location = new Point(12, 12), Size = new Size(260, 48), Font = new Font("Consolas", 24), TextAlign = ContentAlignment.MiddleCenter };
        private readonly CheckBox chk24 = new CheckBox { Name = "chk24", Text = "24 hour clock", Location = new Point(12, 68), AutoSize = true, Checked = true };
        private readonly System.Windows.Forms.Timer timer = new System.Windows.Forms.Timer { Interval = 200 };
        internal Func<DateTime> Now = () => DateTime.Now;

        public MainForm()
        {
            Text = "Clock";
            ClientSize = new Size(284, 100);
            timer.Tick += (sender, e) => ShowTime();
            chk24.CheckedChanged += (sender, e) => ShowTime();
            Controls.AddRange(new Control[] { lblTime, chk24 });
            ShowTime();
            timer.Start();
            FormClosed += (sender, e) => timer.Dispose();
        }

        private void ShowTime() => lblTime.Text = Now().ToString(chk24.Checked ? "HH:mm:ss" : "hh:mm:ss tt", System.Globalization.CultureInfo.InvariantCulture);
    }
}
