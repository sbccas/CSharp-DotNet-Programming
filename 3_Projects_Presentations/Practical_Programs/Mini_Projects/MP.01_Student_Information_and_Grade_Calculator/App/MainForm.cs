using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace StudentInformationAndGradeCalculator
{
    public class MainForm : Form
    {
        private readonly TextBox txtRoll = new TextBox { Name = "txtRoll", Location = new Point(100, 12), Width = 80 };
        private readonly TextBox txtName = new TextBox { Name = "txtName", Location = new Point(100, 42), Width = 200 };
        private readonly ComboBox cboSemester = new ComboBox { Name = "cboSemester", Location = new Point(100, 72), Width = 80, DropDownStyle = ComboBoxStyle.DropDownList };
        private readonly TextBox[] marks = new TextBox[GradeRules.Subjects.Length];
        private readonly ListView lvwResults = new ListView { Name = "lvwResults", Location = new Point(12, 238), Size = new Size(516, 120), View = View.Details, FullRowSelect = true };
        private readonly ToolStripStatusLabel lblStatus = new ToolStripStatusLabel { Name = "lblStatus", Text = "Ready" };
        private readonly ErrorProvider errors = new ErrorProvider { BlinkStyle = ErrorBlinkStyle.NeverBlink };
        private readonly List<StudentResult> results = new List<StudentResult>();

        public MainForm()
        {
            Text = "Student grade calculator";
            ClientSize = new Size(540, 392);
            string[] captions = { "Roll number", "Name", "Semester" };
            for (int i = 0; i < captions.Length; i++)
            {
                Controls.Add(new Label { Text = captions[i], Location = new Point(12, 15 + i * 30), AutoSize = true });
            }

            for (int i = 0; i < marks.Length; i++)
            {
                marks[i] = new TextBox { Name = "txtMarks" + i, Location = new Point(100, 102 + i * 30), Width = 80 };
                Controls.Add(new Label { Text = GradeRules.Subjects[i], Location = new Point(12, 105 + i * 30), AutoSize = true });
            }

            cboSemester.Items.AddRange(new object[] { "1", "2", "3", "4", "5", "6" });
            cboSemester.SelectedIndex = 3;
            foreach ((string title, int width) in new[] { ("Roll", 50), ("Name", 150), ("Sem", 45), ("Total", 55), ("%", 60), ("Result", 60), ("Grade", 50) })
            {
                lvwResults.Columns.Add(title, width);
            }

            Button btnAdd = new Button { Name = "btnAdd", Text = "Add result", Location = new Point(100, 200), Width = 90 };
            Button btnClear = new Button { Name = "btnClear", Text = "Clear form", Location = new Point(200, 200), Width = 90 };
            Button btnReset = new Button { Name = "btnReset", Text = "Reset all", Location = new Point(300, 200), Width = 90 };
            btnAdd.Click += btnAdd_Click;
            btnClear.Click += (sender, e) => ClearInputs();
            btnReset.Click += btnReset_Click;
            AcceptButton = btnAdd;
            StatusStrip status = new StatusStrip { Name = "status" };
            status.Items.Add(lblStatus);
            FormClosed += (sender, e) => errors.Dispose();
            Controls.AddRange(new Control[] { txtRoll, txtName, cboSemester });
            Controls.AddRange(marks);
            Controls.AddRange(new Control[] { btnAdd, btnClear, btnReset, lvwResults, status });
        }

        private void btnAdd_Click(object? sender, EventArgs e)
        {
            errors.Clear();
            if (!int.TryParse(txtRoll.Text, out int roll) || roll <= 0)
            {
                Reject(txtRoll, "Enter a positive roll number.");
                return;
            }

            if (results.Any(r => r.Roll == roll))
            {
                Reject(txtRoll, $"Roll number {roll} is already recorded.");
                return;
            }

            string name = txtName.Text.Trim();
            if (name.Length == 0)
            {
                Reject(txtName, "Enter the name.");
                return;
            }

            int[] scores = new int[marks.Length];
            for (int i = 0; i < marks.Length; i++)
            {
                if (!int.TryParse(marks[i].Text, out scores[i]) || scores[i] < 0 || scores[i] > 100)
                {
                    Reject(marks[i], $"{GradeRules.Subjects[i]}: marks from 0 to 100.");
                    return;
                }
            }

            StudentResult result = GradeRules.Calculate(roll, name, cboSemester.Text, scores);
            results.Add(result);
            lvwResults.Items.Add(new ListViewItem(new[]
            {
                result.Roll.ToString(), result.Name, result.Semester, result.Total.ToString(),
                result.Percentage.ToString("F2"), result.Passed ? "PASS" : "FAIL", result.Grade,
            }));
            ClearInputs();
            ShowSummary();
        }

        private void btnReset_Click(object? sender, EventArgs e)
        {
            if (results.Count == 0 || MessageBox.Show("Remove every record?", "Reset all", MessageBoxButtons.YesNo, MessageBoxIcon.Warning) != DialogResult.Yes)
            {
                return;
            }

            results.Clear();
            lvwResults.Items.Clear();
            ClearInputs();
            lblStatus.Text = "All records removed.";
        }

        private void Reject(Control control, string message)
        {
            errors.SetError(control, message);
            lblStatus.Text = message;
            control.Focus();
        }

        private void ClearInputs()
        {
            errors.Clear();
            txtRoll.Clear();
            txtName.Clear();
            foreach (TextBox box in marks)
            {
                box.Clear();
            }

            txtRoll.Focus();
        }

        private void ShowSummary() => lblStatus.Text = $"{results.Count} record(s), {results.Count(r => r.Passed)} passed.";
    }

    public record StudentResult(int Roll, string Name, string Semester, int Total, double Percentage, bool Passed, string Grade);

    public static class GradeRules
    {
        public const int PassMark = 35;
        public static readonly string[] Subjects = { "C#.NET", "Database", "Networks" };

        public static StudentResult Calculate(int roll, string name, string semester, int[] scores)
        {
            int total = scores.Sum();
            double percentage = (double)total / scores.Length;
            bool passed = scores.All(score => score >= PassMark);
            string grade = !passed ? "-" : percentage >= 75 ? "A" : percentage >= 60 ? "B" : percentage >= 45 ? "C" : "D";
            return new StudentResult(roll, name, semester, total, percentage, passed, grade);
        }
    }
}
