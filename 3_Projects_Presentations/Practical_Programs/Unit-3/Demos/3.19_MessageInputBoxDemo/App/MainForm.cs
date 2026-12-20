using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace MessageInputBoxDemo
{
    public class MainForm : Form
    {
        private readonly Label lblResult = new Label { Name = "lblResult", Location = new Point(20, 60), AutoSize = true, Text = "Nothing done yet" };
        private string record = "Record 1";

        public MainForm()
        {
            Text = "MessageBox and InputBox";
            ClientSize = new Size(360, 95);
            Button btnGreet = new Button { Name = "btnGreet", Text = "Greet", Location = new Point(20, 15) };
            Button btnDelete = new Button { Name = "btnDelete", Text = "Delete", Location = new Point(105, 15) };
            Button btnRename = new Button { Name = "btnRename", Text = "Rename", Location = new Point(190, 15) };
            Button btnBasic = new Button { Name = "btnBasic", Text = "InputBox", Location = new Point(275, 15) };

            btnGreet.Click += (sender, e) =>
            {
                DialogResult result = MessageBox.Show("Welcome to Unit 3.", "Greeting", MessageBoxButtons.OK, MessageBoxIcon.Information);
                lblResult.Text = "Greeting closed with " + result;
            };
            btnDelete.Click += BtnDelete_Click;
            btnRename.Click += BtnRename_Click;
            btnBasic.Click += (sender, e) =>
            {
                string name = Microsoft.VisualBasic.Interaction.InputBox("Your name:", "InputBox", "Student");
                lblResult.Text = name.Length == 0 ? "Empty string: cancelled or nothing typed" : "InputBox returned " + name;
            };
            Controls.AddRange(new Control[] { btnGreet, btnDelete, btnRename, btnBasic, lblResult });
        }

        private void BtnDelete_Click(object? sender, EventArgs e)
        {
            DialogResult answer = MessageBox.Show("Delete " + record + "?", "Confirm",
                MessageBoxButtons.YesNo, MessageBoxIcon.Question, MessageBoxDefaultButton.Button2);
            lblResult.Text = answer == DialogResult.Yes ? record + " deleted" : record + " kept";
        }

        private void BtnRename_Click(object? sender, EventArgs e)
        {
            using InputDialog dialog = new InputDialog("New name:", record);
            if (dialog.ShowDialog(this) == DialogResult.OK)
            {
                record = dialog.Value;
                lblResult.Text = "Renamed to " + record;
            }
            else
            {
                lblResult.Text = "Rename cancelled";
            }
        }
    }

    /// <summary>A small input box of our own, with a clear Cancel result and validation.</summary>
    public class InputDialog : Form
    {
        private readonly TextBox txtValue = new TextBox { Name = "txtValue", Location = new Point(15, 35), Width = 240 };

        public InputDialog(string prompt, string initial)
        {
            Text = "Input";
            ClientSize = new Size(270, 105);
            FormBorderStyle = FormBorderStyle.FixedDialog;
            StartPosition = FormStartPosition.CenterParent;
            MaximizeBox = false;
            MinimizeBox = false;
            txtValue.Text = initial;

            Button btnOk = new Button { Name = "btnOk", Text = "OK", Location = new Point(95, 68), DialogResult = DialogResult.OK };
            Button btnCancel = new Button { Name = "btnCancel", Text = "Cancel", Location = new Point(180, 68), DialogResult = DialogResult.Cancel };
            AcceptButton = btnOk;
            CancelButton = btnCancel;
            FormClosing += (sender, e) =>
            {
                if (DialogResult == DialogResult.OK && Value.Length == 0)
                {
                    e.Cancel = true;   // refuse an empty value
                }
            };
            Controls.AddRange(new Control[] { new Label { Text = prompt, Location = new Point(15, 12), AutoSize = true }, txtValue, btnOk, btnCancel });
        }

        public string Value => txtValue.Text.Trim();
    }
}
