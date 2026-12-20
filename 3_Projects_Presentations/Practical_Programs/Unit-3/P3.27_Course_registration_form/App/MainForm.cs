using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace CourseRegistrationForm
{
    public class MainForm : Form
    {
        private readonly TextBox txtName = new TextBox { Name = "txtName", Location = new Point(12, 12), Width = 180 };
        private readonly ComboBox cboCourse = new ComboBox { Name = "cboCourse", Location = new Point(12, 44), Width = 180, DropDownStyle = ComboBoxStyle.DropDownList };
        private readonly RadioButton radMorning = new RadioButton { Name = "radMorning", Text = "Morning", Location = new Point(12, 76), AutoSize = true, Checked = true };
        private readonly RadioButton radNoon = new RadioButton { Name = "radNoon", Text = "Noon", Location = new Point(110, 76), AutoSize = true };
        private readonly CheckBox chkSports = new CheckBox { Name = "chkSports", Text = "Sports", Location = new Point(12, 102), AutoSize = true };
        private readonly CheckBox chkMusic = new CheckBox { Name = "chkMusic", Text = "Music", Location = new Point(110, 102), AutoSize = true };
        private readonly Label lblSummary = new Label { Name = "lblSummary", Location = new Point(12, 166), Size = new Size(260, 50) };

        public MainForm()
        {
            Text = "Registration";
            ClientSize = new Size(284, 224);
            cboCourse.Items.AddRange(new object[] { "BCA", "B.Sc. (I.T.)", "MSc IT" });
            Button btnRegister = new Button { Name = "btnRegister", Text = "Register", Location = new Point(12, 132) };
            Button btnReset = new Button { Name = "btnReset", Text = "Reset", Location = new Point(110, 132) };
            btnRegister.Click += btnRegister_Click;
            btnReset.Click += (sender, e) => ResetForm();
            Controls.AddRange(new Control[] { txtName, cboCourse, radMorning, radNoon, chkSports, chkMusic, btnRegister, btnReset, lblSummary });
        }

        private void btnRegister_Click(object? sender, EventArgs e)
        {
            if (txtName.Text.Trim().Length == 0 || cboCourse.SelectedIndex < 0)
            {
                lblSummary.Text = "Enter the name and choose a course.";
                return;
            }

            List<string> hobbies = new List<string>();
            if (chkSports.Checked) hobbies.Add("Sports");
            if (chkMusic.Checked) hobbies.Add("Music");
            string shift = radMorning.Checked ? "Morning" : "Noon";
            lblSummary.Text = $"{txtName.Text.Trim()}, {cboCourse.SelectedItem}, {shift}\nHobbies: {(hobbies.Count == 0 ? "none" : string.Join(", ", hobbies))}";
        }

        private void ResetForm()
        {
            txtName.Clear();
            cboCourse.SelectedIndex = -1;
            radMorning.Checked = true;
            chkSports.Checked = chkMusic.Checked = false;
            lblSummary.Text = "";
            txtName.Focus();
        }
    }
}
