using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace RenameWithInputBoxStyleDialogAndConfirm
{
    public class MainForm : Form
    {
        private readonly Label lblName = new Label { Name = "lblName", Location = new Point(12, 16), AutoSize = true, Text = "Nickname: Student" };

        public MainForm()
        {
            Text = "Profile";
            ClientSize = new Size(260, 90);
            Button btnRename = new Button { Name = "btnRename", Text = "Rename", Location = new Point(12, 48) };
            btnRename.Click += btnRename_Click;
            Controls.Add(lblName);
            Controls.Add(btnRename);
        }

        private static string? Ask(string prompt)
        {
            using Form input = new Form { Text = "Input", ClientSize = new Size(240, 100), FormBorderStyle = FormBorderStyle.FixedDialog, StartPosition = FormStartPosition.CenterParent, MinimizeBox = false, MaximizeBox = false };
            TextBox box = new TextBox { Name = "txtInput", Location = new Point(12, 34), Width = 216 };
            Button ok = new Button { Name = "btnOk", Text = "OK", DialogResult = DialogResult.OK, Location = new Point(72, 66) };
            Button cancel = new Button { Name = "btnCancel", Text = "Cancel", DialogResult = DialogResult.Cancel, Location = new Point(153, 66) };
            input.Controls.Add(new Label { Text = prompt, Location = new Point(12, 12), AutoSize = true });
            input.Controls.AddRange(new Control[] { box, ok, cancel });
            input.AcceptButton = ok;
            input.CancelButton = cancel;
            return input.ShowDialog() == DialogResult.OK ? box.Text.Trim() : null;
        }

        private void btnRename_Click(object? sender, EventArgs e)
        {
            string? name = Ask("New nickname:");
            if (string.IsNullOrEmpty(name))
            {
                return;
            }

            if (MessageBox.Show($"Use the name {name}?", "Confirm", MessageBoxButtons.YesNo, MessageBoxIcon.Question) == DialogResult.Yes)
            {
                lblName.Text = "Nickname: " + name;
            }
        }
    }
}
