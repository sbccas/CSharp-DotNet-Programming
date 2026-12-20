using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace GroupBoxPanelDemo
{
    public class MainForm : Form
    {
        private readonly GroupBox grpCourse = new GroupBox { Name = "grpCourse", Text = "Course", Location = new Point(12, 8), Size = new Size(160, 76) };
        private readonly GroupBox grpShift = new GroupBox { Name = "grpShift", Text = "Shift", Location = new Point(184, 8), Size = new Size(160, 76) };
        private readonly CheckBox chkShift = new CheckBox { Name = "chkShift", Text = "Choose a shift", Location = new Point(184, 90), AutoSize = true, Checked = true };
        private readonly Panel pnlSummary = new Panel { Name = "pnlSummary", BorderStyle = BorderStyle.FixedSingle, Location = new Point(12, 120), Size = new Size(332, 44), AutoScroll = true };
        private readonly Label lblSummary = new Label { Name = "lblSummary", AutoSize = true, Location = new Point(8, 12) };

        public MainForm()
        {
            Text = "GroupBox and Panel demo";
            ClientSize = new Size(356, 176);
            AddRadio(grpCourse, "radBca", "BCA", 20, true);
            AddRadio(grpCourse, "radBsc", "B.Sc. (I.T.)", 44, false);
            AddRadio(grpShift, "radMorning", "Morning", 20, true);
            AddRadio(grpShift, "radNoon", "Noon", 44, false);
            chkShift.CheckedChanged += (sender, e) =>
            {
                grpShift.Enabled = chkShift.Checked;
                ShowSummary();
            };
            pnlSummary.Controls.Add(lblSummary);
            Controls.AddRange(new Control[] { grpCourse, grpShift, chkShift, pnlSummary });
            ShowSummary();
        }

        private void AddRadio(GroupBox group, string name, string text, int top, bool isChecked)
        {
            RadioButton radio = new RadioButton { Name = name, Text = text, Location = new Point(12, top), AutoSize = true, Checked = isChecked };
            radio.CheckedChanged += (sender, e) => ShowSummary();
            group.Controls.Add(radio);
        }

        private static string Chosen(GroupBox group)
        {
            foreach (Control control in group.Controls)
            {
                if (control is RadioButton radio && radio.Checked)
                {
                    return radio.Text;
                }
            }

            return "none";
        }

        private void ShowSummary()
        {
            string shift = grpShift.Enabled ? Chosen(grpShift) : "not chosen";
            lblSummary.Text = $"Course: {Chosen(grpCourse)}, shift: {shift}";
        }
    }
}
