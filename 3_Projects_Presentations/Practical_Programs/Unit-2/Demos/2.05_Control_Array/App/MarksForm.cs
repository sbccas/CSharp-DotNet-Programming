using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace ControlArrayDemo
{
    // The form is built entirely in code so that the control array is easy to see.
    public class MarksForm : Form
    {
        private readonly TextBox[] _markBoxes = new TextBox[3];      // array of controls
        private readonly List<Button> _buttons = new List<Button>(); // collection of controls
        private readonly Label _result = new Label();

        public MarksForm()
        {
            Text = "Control array demo";
            ClientSize = new Size(320, 220);

            // 1. Create similar controls in a loop.
            for (int i = 0; i < _markBoxes.Length; i++)
            {
                TextBox box = new TextBox();
                box.Name = "txtMark" + (i + 1);
                box.Location = new Point(20, 20 + i * 35);
                box.Text = "0";
                _markBoxes[i] = box;
                Controls.Add(box);
            }

            // 2. Create buttons that share one event handler. Tag tells them apart.
            string[] actions = { "Total", "Highest", "Clear" };
            for (int i = 0; i < actions.Length; i++)
            {
                Button button = new Button();
                button.Name = "btn" + actions[i];
                button.Text = actions[i];
                button.Tag = actions[i];
                button.Location = new Point(20 + i * 95, 135);
                button.Click += ActionButton_Click;
                _buttons.Add(button);
                Controls.Add(button);
            }

            _result.Name = "lblResult";
            _result.AutoSize = true;
            _result.Location = new Point(20, 180);
            Controls.Add(_result);
        }

        // 3. One handler for all buttons: sender is the button that was clicked.
        private void ActionButton_Click(object? sender, EventArgs e)
        {
            if (sender is not Button clicked)
            {
                return;
            }

            switch (clicked.Tag as string)
            {
                case "Total":
                    int total = 0;
                    foreach (TextBox box in _markBoxes)
                    {
                        total += ReadMark(box);
                    }
                    _result.Text = "Total: " + total;
                    break;

                case "Highest":
                    int highest = 0;
                    foreach (TextBox box in _markBoxes)
                    {
                        highest = Math.Max(highest, ReadMark(box));
                    }
                    _result.Text = "Highest: " + highest;
                    break;

                case "Clear":
                    // 4. Iterate over the form's own Controls collection.
                    foreach (Control control in Controls)
                    {
                        if (control is TextBox textBox)
                        {
                            textBox.Text = "0";
                        }
                    }
                    _result.Text = "Cleared";
                    break;
            }
        }

        private static int ReadMark(TextBox box)
        {
            return int.TryParse(box.Text, out int mark) ? mark : 0;
        }
    }
}
