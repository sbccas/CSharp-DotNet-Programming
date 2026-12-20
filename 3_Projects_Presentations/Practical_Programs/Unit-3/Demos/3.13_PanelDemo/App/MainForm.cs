using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace PanelDemo
{
    public class MainForm : Form
    {
        private readonly Panel pnlPersonal = new Panel { Name = "pnlPersonal", Location = new Point(20, 55), Size = new Size(300, 100), BorderStyle = BorderStyle.FixedSingle };
        private readonly Panel pnlAcademic = new Panel { Name = "pnlAcademic", Location = new Point(20, 55), Size = new Size(300, 100), BorderStyle = BorderStyle.FixedSingle, AutoScroll = true, Visible = false };

        public MainForm()
        {
            Text = "Panel demo";
            ClientSize = new Size(340, 175);
            Button btnPersonal = new Button { Name = "btnPersonal", Text = "Personal", Location = new Point(20, 15) };
            Button btnAcademic = new Button { Name = "btnAcademic", Text = "Academic", Location = new Point(110, 15) };

            pnlPersonal.Controls.Add(new Label { Text = "Name:", Location = new Point(10, 15), AutoSize = true });
            pnlPersonal.Controls.Add(new TextBox { Name = "txtName", Location = new Point(80, 12), Width = 180 });
            pnlPersonal.Controls.Add(new Label { Text = "City:", Location = new Point(10, 50), AutoSize = true });
            pnlPersonal.Controls.Add(new TextBox { Name = "txtCity", Location = new Point(80, 47), Width = 180 });

            for (int i = 1; i <= 6; i++)
            {
                pnlAcademic.Controls.Add(new CheckBox { Name = "chkSubject" + i, Text = "Subject " + i, Location = new Point(10, (i - 1) * 28 + 8), AutoSize = true });
            }

            btnPersonal.Click += (sender, e) => ShowStep(pnlPersonal);
            btnAcademic.Click += (sender, e) => ShowStep(pnlAcademic);
            Controls.AddRange(new Control[] { btnPersonal, btnAcademic, pnlPersonal, pnlAcademic });
        }

        private void ShowStep(Panel step)
        {
            pnlPersonal.Visible = step == pnlPersonal;
            pnlAcademic.Visible = step == pnlAcademic;
        }
    }
}
