using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace GradeCalculatorForThreeSubjects
{
    public class MainForm : Form
    {
        private readonly TextBox[] boxes = new TextBox[3];
        private readonly Label lblResult = new Label { Name = "lblResult", Location = new Point(12, 148), Size = new Size(280, 40) };

        public MainForm()
        {
            Text = "Grade calculator";
            ClientSize = new Size(300, 196);
            string[] subjects = { "C#.NET", "Database", "Networks" };
            for (int i = 0; i < boxes.Length; i++)
            {
                boxes[i] = new TextBox { Name = "txtMarks" + i, Location = new Point(100, 12 + i * 32), Width = 80 };
                Controls.Add(new Label { Text = subjects[i], Location = new Point(12, 15 + i * 32), AutoSize = true });
                Controls.Add(boxes[i]);
            }

            Button btnCalculate = new Button { Name = "btnCalculate", Text = "Calculate", Location = new Point(100, 110) };
            btnCalculate.Click += btnCalculate_Click;
            Controls.Add(btnCalculate);
            Controls.Add(lblResult);
        }

        private void btnCalculate_Click(object? sender, EventArgs e)
        {
            int total = 0;
            bool passed = true;
            foreach (TextBox box in boxes)
            {
                if (!int.TryParse(box.Text, out int marks) || marks < 0 || marks > 100)
                {
                    lblResult.Text = "Marks must be 0 to 100.";
                    box.Focus();
                    return;
                }

                total += marks;
                passed &= marks >= 35;
            }

            double percentage = total / 3.0;
            string grade = !passed ? "-" : percentage >= 75 ? "A" : percentage >= 60 ? "B" : percentage >= 45 ? "C" : "D";
            lblResult.Text = $"Total {total}, {percentage:F2}%\n{(passed ? "PASS" : "FAIL")}, grade {grade}";
        }
    }
}
