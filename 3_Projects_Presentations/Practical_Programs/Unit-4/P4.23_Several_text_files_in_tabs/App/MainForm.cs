using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Windows.Forms;

namespace SeveralTextFilesInTabs
{
    public class MainForm : Form
    {
        private readonly TabControl tabs = new TabControl { Name = "tabs", Dock = DockStyle.Fill };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Dock = DockStyle.Bottom, Height = 22, Text = "No files open." };

        public MainForm()
        {
            Text = "File tabs";
            ClientSize = new Size(320, 180);
            Button btnOpen = new Button { Name = "btnOpen", Text = "Open files...", Dock = DockStyle.Top, Height = 28 };
            btnOpen.Click += (sender, e) =>
            {
                using OpenFileDialog dialog = new OpenFileDialog { Multiselect = true, Filter = "Text files (*.txt)|*.txt" };
                if (dialog.ShowDialog(this) == DialogResult.OK)
                {
                    OpenFiles(dialog.FileNames);
                }
            };
            Controls.Add(tabs);
            Controls.Add(btnOpen);
            Controls.Add(lblStatus);
        }

        internal void OpenFiles(string[] paths)
        {
            int skipped = 0;
            foreach (string path in paths)
            {
                string full = Path.GetFullPath(path);
                if (tabs.TabPages.ContainsKey(full))
                {
                    continue;
                }

                try
                {
                    TabPage page = new TabPage(Path.GetFileName(full)) { Name = full };
                    page.Controls.Add(new TextBox { Multiline = true, ReadOnly = true, Dock = DockStyle.Fill, Text = File.ReadAllText(full) });
                    tabs.TabPages.Add(page);
                }
                catch (Exception ex) when (ex is IOException || ex is UnauthorizedAccessException)
                {
                    skipped++;
                }
            }

            lblStatus.Text = $"{tabs.TabCount} open, {skipped} skipped.";
        }
    }
}
