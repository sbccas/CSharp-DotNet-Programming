using System;
using System.Drawing;
using System.Windows.Forms;

namespace QuizApp
{
    public class QuizForm : Form
    {
        private readonly string[] _questions =
        {
            "Which keyword declares a constant?",
            "What is the index of the first array element?",
            "Which collection works in first-in, first-out order?"
        };
        private readonly string[,] _options =
        {
            { "static", "const", "final", "var" },
            { "-1", "0", "1", "Length" },
            { "Stack", "List", "Queue", "HashSet" }
        };
        private readonly int[] _correct = { 1, 1, 2 };

        private readonly RadioButton[] _choices = new RadioButton[4];
        private readonly Label _question = new Label();
        private readonly Button _next = new Button();
        private int _current;
        private int _selected = -1;
        private int _score;

        public QuizForm()
        {
            Text = "Short quiz";
            ClientSize = new Size(380, 230);

            _question.Name = "lblQuestion";
            _question.SetBounds(15, 15, 350, 25);
            Controls.Add(_question);

            for (int i = 0; i < _choices.Length; i++)
            {
                RadioButton choice = new RadioButton();
                choice.Name = "rdo" + i;
                choice.Tag = i;
                choice.SetBounds(30, 45 + i * 32, 300, 28);
                choice.CheckedChanged += Choice_CheckedChanged;
                _choices[i] = choice;
                Controls.Add(choice);
            }

            _next.Name = "btnNext";
            _next.Text = "Next";
            _next.SetBounds(15, 185, 100, 32);
            _next.Click += Next_Click;
            Controls.Add(_next);

            ShowQuestion();
        }

        private void ShowQuestion()
        {
            _selected = -1;
            _next.Enabled = false;
            _question.Text = _questions[_current];
            for (int i = 0; i < _choices.Length; i++)
            {
                _choices[i].Checked = false;
                _choices[i].Text = _options[_current, i];
            }
        }

        private void Choice_CheckedChanged(object? sender, EventArgs e)
        {
            if (sender is RadioButton { Checked: true } choice && choice.Tag is int index)
            {
                _selected = index;
                _next.Enabled = true;
            }
        }

        private void Next_Click(object? sender, EventArgs e)
        {
            if (_selected == _correct[_current])
            {
                _score++;
            }
            _current++;
            if (_current < _questions.Length)
            {
                ShowQuestion();
                return;
            }

            _question.Text = "Score: " + _score + " of " + _questions.Length;
            _next.Enabled = false;
            foreach (RadioButton choice in _choices)
            {
                choice.Visible = false;
            }
        }
    }
}
