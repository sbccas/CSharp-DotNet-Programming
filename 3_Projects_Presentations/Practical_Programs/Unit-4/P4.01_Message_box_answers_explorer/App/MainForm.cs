using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace MessageBoxAnswersExplorer
{
    public class MainForm : Form
    {
        private readonly Label lblAnswer = new Label { Name = "lblAnswer", Location = new Point(12, 52), AutoSize = true, Text = "No question yet." };

        public MainForm()
        {
            Text = "Message boxes";
            ClientSize = new Size(280, 80);
            Button btnDelete = new Button { Name = "btnDelete", Text = "Delete draft", Location = new Point(12, 12), Width = 100 };
            Button btnSend = new Button { Name = "btnSend", Text = "Submit form", Location = new Point(122, 12), Width = 100 };
            btnDelete.Click += (sender, e) => Report(MessageBox.Show("Delete the draft?", "Delete", MessageBoxButtons.YesNo, MessageBoxIcon.Warning));
            btnSend.Click += (sender, e) => Report(MessageBox.Show("Submit the form now?", "Submit", MessageBoxButtons.OKCancel, MessageBoxIcon.Question));
            Controls.AddRange(new Control[] { btnDelete, btnSend, lblAnswer });
        }

        private void Report(DialogResult answer) => lblAnswer.Text = $"You chose {answer}.";
    }
}
