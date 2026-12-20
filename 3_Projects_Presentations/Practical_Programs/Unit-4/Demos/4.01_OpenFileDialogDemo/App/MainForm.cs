using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Windows.Forms;

namespace OpenFileDialogDemo
{
    public class MainForm : Form
    {
        private readonly TextBox txtContent = new TextBox { Name = "txtContent", Multiline = true, ReadOnly = true, ScrollBars = ScrollBars.Vertical, Location = new Point(12, 48), Size = new Size(356, 110) };
        private readonly Label lblFile = new Label { Name = "lblFile", Location = new Point(12, 166), Size = new Size(356, 20), Text = "No file open" };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(12, 188), Size = new Size(356, 36), Text = "Ready" };

        public MainForm()
        {
            Text = "OpenFileDialog demo";
            ClientSize = new Size(380, 232);
            Button btnOpen = new Button { Name = "btnOpen", Text = "&Open...", Location = new Point(12, 12) };
            Button btnFolder = new Button { Name = "btnFolder", Text = "&Folder...", Location = new Point(100, 12) };
            btnOpen.Click += btnOpen_Click;
            btnFolder.Click += btnFolder_Click;
            Controls.AddRange(new Control[] { btnOpen, btnFolder, txtContent, lblFile, lblStatus });
        }

        private void btnOpen_Click(object? sender, EventArgs e)
        {
            using OpenFileDialog dialog = new OpenFileDialog
            {
                Title = "Open a text file",
                Filter = "Text files (*.txt)|*.txt|CSV files (*.csv)|*.csv|All files (*.*)|*.*",
                CheckFileExists = true,
                RestoreDirectory = true
            };

            if (dialog.ShowDialog(this) == DialogResult.OK)
            {
                LoadFile(dialog.FileName);
            }
            else
            {
                lblStatus.Text = "Open cancelled. Nothing changed.";
            }
        }

        private void btnFolder_Click(object? sender, EventArgs e)
        {
            using FolderBrowserDialog dialog = new FolderBrowserDialog { Description = "Choose a folder" };
            lblStatus.Text = dialog.ShowDialog(this) == DialogResult.OK
                ? "Folder: " + dialog.SelectedPath
                : "No folder chosen.";
        }

        /// <summary>Validate and read a file. Returns true when its text is shown.</summary>
        public bool LoadFile(string path)
        {
            string extension = Path.GetExtension(path).ToLowerInvariant();
            if (extension != ".txt" && extension != ".csv")
            {
                lblStatus.Text = "Only .txt and .csv files are read by this program.";
                return false;
            }

            try
            {
                if (new FileInfo(path).Length > 100 * 1024)
                {
                    lblStatus.Text = "The file is larger than 100 KB.";
                    return false;
                }

                txtContent.Text = File.ReadAllText(path);
                lblFile.Text = Path.GetFileName(path);
                lblStatus.Text = $"Loaded {txtContent.TextLength} characters.";
                return true;
            }
            catch (FileNotFoundException)
            {
                lblStatus.Text = "The file was not found.";
            }
            catch (Exception ex) when (ex is IOException || ex is UnauthorizedAccessException)
            {
                lblStatus.Text = "The file could not be read: " + ex.Message;
            }

            return false;
        }
    }
}
