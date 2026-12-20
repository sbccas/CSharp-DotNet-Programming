using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Windows.Forms;

namespace TextFileCopier
{
    public class MainForm : Form
    {
        private readonly Label lblSource = new Label { Name = "lblSource", Location = new Point(12, 48), AutoSize = true, Text = "No source file." };
        private readonly Button btnConvert = new Button { Name = "btnConvert", Text = "Convert...", Location = new Point(12, 74), Width = 100, Enabled = false };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(12, 110), AutoSize = true };
        private string source = "";

        public MainForm()
        {
            Text = "Upper case copier";
            ClientSize = new Size(300, 138);
            Button btnSource = new Button { Name = "btnSource", Text = "Choose source...", Location = new Point(12, 12), Width = 120 };
            btnSource.Click += (sender, e) =>
            {
                using OpenFileDialog dialog = new OpenFileDialog { Filter = "Text files (*.txt)|*.txt" };
                if (dialog.ShowDialog(this) == DialogResult.OK)
                {
                    UseSource(dialog.FileName);
                }
            };
            btnConvert.Click += (sender, e) =>
            {
                using SaveFileDialog dialog = new SaveFileDialog { Filter = "Text files (*.txt)|*.txt", FileName = "converted.txt" };
                if (dialog.ShowDialog(this) == DialogResult.OK)
                {
                    Convert(dialog.FileName);
                }
            };
            Controls.AddRange(new Control[] { btnSource, lblSource, btnConvert, lblStatus });
        }

        internal void UseSource(string path)
        {
            source = path;
            lblSource.Text = "Source: " + Path.GetFileName(path);
            btnConvert.Enabled = true;
        }

        internal void Convert(string destination)
        {
            if (string.Equals(Path.GetFullPath(destination), Path.GetFullPath(source), StringComparison.OrdinalIgnoreCase))
            {
                lblStatus.Text = "Choose a different destination.";
                return;
            }

            try
            {
                File.WriteAllText(destination, File.ReadAllText(source).ToUpper());
                lblStatus.Text = "Written " + Path.GetFileName(destination);
            }
            catch (Exception ex) when (ex is IOException || ex is UnauthorizedAccessException)
            {
                lblStatus.Text = "The copy failed.";
            }
        }
    }
}
