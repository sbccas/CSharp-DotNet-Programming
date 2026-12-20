using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Windows.Forms;

namespace TextFileStatistics
{
    public class MainForm : Form
    {
        private readonly Label lblFile = new Label { Name = "lblFile", Location = new Point(12, 48), AutoSize = true, Text = "No file opened." };
        private readonly Label lblStats = new Label { Name = "lblStats", Location = new Point(12, 72), AutoSize = true };

        public MainForm()
        {
            Text = "File statistics";
            ClientSize = new Size(300, 100);
            Button btnOpen = new Button { Name = "btnOpen", Text = "Open...", Location = new Point(12, 12) };
            btnOpen.Click += btnOpen_Click;
            Controls.AddRange(new Control[] { btnOpen, lblFile, lblStats });
        }

        private void btnOpen_Click(object? sender, EventArgs e)
        {
            using OpenFileDialog dialog = new OpenFileDialog { Title = "Choose a text file", Filter = "Text files (*.txt)|*.txt|All files (*.*)|*.*" };
            if (dialog.ShowDialog(this) == DialogResult.OK)
            {
                Analyse(dialog.FileName);
            }
        }

        internal void Analyse(string path)
        {
            try
            {
                string text = File.ReadAllText(path);
                int lines = File.ReadAllLines(path).Length;
                int words = text.Split(new[] { ' ', '\r', '\n', '\t' }, StringSplitOptions.RemoveEmptyEntries).Length;
                lblFile.Text = Path.GetFileName(path);
                lblStats.Text = $"Lines {lines}, words {words}, characters {text.Length}";
            }
            catch (Exception ex) when (ex is IOException || ex is UnauthorizedAccessException)
            {
                lblFile.Text = "The file could not be read.";
                lblStats.Text = "";
            }
        }
    }
}
