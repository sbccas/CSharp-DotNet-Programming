using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Windows.Forms;

namespace NoteSaverWithSaveFileDialog
{
    public class MainForm : Form
    {
        private readonly TextBox txtNote = new TextBox { Name = "txtNote", Multiline = true, Location = new Point(12, 12), Size = new Size(260, 90) };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(12, 144), AutoSize = true };

        public MainForm()
        {
            Text = "Note saver";
            ClientSize = new Size(284, 170);
            Button btnSave = new Button { Name = "btnSave", Text = "Save...", Location = new Point(12, 110) };
            btnSave.Click += btnSave_Click;
            Controls.AddRange(new Control[] { txtNote, btnSave, lblStatus });
        }

        private void btnSave_Click(object? sender, EventArgs e)
        {
            if (txtNote.Text.Trim().Length == 0)
            {
                lblStatus.Text = "Type a note first.";
                return;
            }

            using SaveFileDialog dialog = new SaveFileDialog { Title = "Save the note", Filter = "Text files (*.txt)|*.txt", DefaultExt = "txt", OverwritePrompt = true };
            if (dialog.ShowDialog(this) == DialogResult.OK)
            {
                SaveNote(dialog.FileName);
            }
            else
            {
                lblStatus.Text = "Not saved.";
            }
        }

        internal void SaveNote(string path)
        {
            try
            {
                File.WriteAllText(path, txtNote.Text);
                lblStatus.Text = "Saved " + Path.GetFileName(path);
            }
            catch (Exception ex) when (ex is IOException || ex is UnauthorizedAccessException)
            {
                lblStatus.Text = "Could not save the file.";
            }
        }
    }
}
