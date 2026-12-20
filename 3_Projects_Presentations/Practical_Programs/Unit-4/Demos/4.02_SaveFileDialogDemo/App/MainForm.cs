using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Windows.Forms;

namespace SaveFileDialogDemo
{
    public class MainForm : Form
    {
        private readonly TextBox txtNote = new TextBox { Name = "txtNote", Multiline = true, Location = new Point(12, 12), Size = new Size(356, 120), Text = "Practical submitted on Friday." };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(12, 176), Size = new Size(356, 36), Text = "Not saved" };

        public MainForm()
        {
            Text = "SaveFileDialog demo";
            ClientSize = new Size(380, 220);
            Button btnSave = new Button { Name = "btnSave", Text = "Save &As...", Location = new Point(12, 140), Width = 90 };
            btnSave.Click += btnSave_Click;
            Controls.AddRange(new Control[] { txtNote, btnSave, lblStatus });
        }

        private void btnSave_Click(object? sender, EventArgs e)
        {
            if (txtNote.Text.Trim().Length == 0)
            {
                lblStatus.Text = "Type some text before saving.";
                return;
            }

            using SaveFileDialog dialog = new SaveFileDialog
            {
                Title = "Save the note",
                Filter = "Text files (*.txt)|*.txt|All files (*.*)|*.*",
                DefaultExt = "txt",
                AddExtension = true,
                OverwritePrompt = true,
                FileName = "note"
            };

            if (dialog.ShowDialog(this) == DialogResult.OK)
            {
                SaveTo(dialog.FileName);
            }
            else
            {
                lblStatus.Text = "Save cancelled.";
            }
        }

        /// <summary>Write the note. Returns false, keeping the text on screen, when writing fails.</summary>
        public bool SaveTo(string path)
        {
            try
            {
                File.WriteAllText(path, txtNote.Text);
                lblStatus.Text = "Saved " + Path.GetFileName(path);
                return true;
            }
            catch (Exception ex) when (ex is IOException || ex is UnauthorizedAccessException)
            {
                lblStatus.Text = "Could not save " + Path.GetFileName(path) + ".";
                return false;
            }
        }
    }
}
