using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace OneQuestionAtATimeQuiz
{
    public class MainForm : Form
    {
        private readonly Label lblQuestion = new Label { Name = "lblQuestion", Location = new Point(12, 12), Size = new Size(300, 20) };
        private readonly RadioButton[] options = new RadioButton[3];
        private readonly Button btnNext = new Button { Name = "btnNext", Text = "Next", Location = new Point(12, 118) };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(100, 122), AutoSize = true };
        private readonly (string Text, string[] Choices, int Answer)[] questions =
        {
            ("Which property holds a TextBox's characters?", new[] { "Text", "Value", "Caption" }, 0),
            ("Which event follows a button press?", new[] { "Load", "Click", "Paint" }, 1),
            ("Which control repeats an action at intervals?", new[] { "Panel", "Label", "Timer" }, 2),
        };
        private int current, score;

        public MainForm()
        {
            Text = "Quiz";
            ClientSize = new Size(324, 154);
            for (int i = 0; i < options.Length; i++)
            {
                options[i] = new RadioButton { Name = "radOption" + i, Location = new Point(16, 38 + i * 24), AutoSize = true };
                Controls.Add(options[i]);
            }

            btnNext.Click += btnNext_Click;
            Controls.AddRange(new Control[] { lblQuestion, btnNext, lblStatus });
            ShowQuestion();
        }

        private void ShowQuestion()
        {
            lblQuestion.Text = questions[current].Text;
            for (int i = 0; i < options.Length; i++)
            {
                options[i].Text = questions[current].Choices[i];
                options[i].Checked = false;
                options[i].Enabled = true;
            }

            lblStatus.Text = $"Question {current + 1} of {questions.Length}";
        }

        private void btnNext_Click(object? sender, EventArgs e)
        {
            if (btnNext.Text == "Restart")
            {
                current = score = 0;
                btnNext.Text = "Next";
                ShowQuestion();
                return;
            }

            int chosen = Array.FindIndex(options, option => option.Checked);
            if (chosen < 0)
            {
                lblStatus.Text = "Choose an answer first.";
                return;
            }

            if (chosen == questions[current].Answer) score++;
            current++;
            if (current < questions.Length)
            {
                ShowQuestion();
                return;
            }

            foreach (RadioButton option in options) option.Enabled = false;
            lblStatus.Text = $"Score: {score} of {questions.Length}";
            btnNext.Text = "Restart";
        }
    }
}
