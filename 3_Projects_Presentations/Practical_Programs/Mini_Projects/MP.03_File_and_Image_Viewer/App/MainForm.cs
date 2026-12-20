using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Windows.Forms;

namespace FileAndImageViewer
{
    public class MainForm : Form
    {
        private const long MaxBytes = 2 * 1024 * 1024;
        private static readonly string[] TextTypes = { ".txt", ".csv" };
        private static readonly string[] ImageTypes = { ".png", ".jpg", ".bmp", ".gif" };
        private readonly ListView lvwFiles = new ListView { Name = "lvwFiles", Dock = DockStyle.Fill, View = View.Details, FullRowSelect = true, HideSelection = false, MultiSelect = false };
        private readonly TextBox txtPreview = new TextBox { Name = "txtPreview", Multiline = true, ReadOnly = true, Dock = DockStyle.Fill, ScrollBars = ScrollBars.Both, WordWrap = false, Visible = false };
        private readonly PictureBox picPreview = new PictureBox { Name = "picPreview", Dock = DockStyle.Fill, SizeMode = PictureBoxSizeMode.Zoom, Visible = false };
        private readonly Label lblInfo = new Label { Name = "lblInfo", Dock = DockStyle.Bottom, Height = 52, Text = "Open a folder or create the samples." };
        private readonly ToolStripStatusLabel lblStatus = new ToolStripStatusLabel { Name = "lblStatus", Text = "Ready" };
        private string folder = "";

        public MainForm()
        {
            Text = "File and image viewer";
            ClientSize = new Size(560, 320);
            MenuStrip menu = new MenuStrip { Name = "menu" };
            ToolStripMenuItem file = new ToolStripMenuItem("&File");
            ToolStripMenuItem openItem = new ToolStripMenuItem("&Open folder...") { Name = "mnuOpenFolder", ShortcutKeys = Keys.Control | Keys.O };
            ToolStripMenuItem samplesItem = new ToolStripMenuItem("Create &samples") { Name = "mnuSamples" };
            ToolStripMenuItem exitItem = new ToolStripMenuItem("E&xit") { Name = "mnuExit" };
            file.DropDownItems.AddRange(new ToolStripItem[] { openItem, samplesItem, new ToolStripSeparator(), exitItem });
            menu.Items.Add(file);
            ToolStrip tools = new ToolStrip { Name = "tools" };
            ToolStripButton openButton = new ToolStripButton("Open folder") { Name = "tsbOpenFolder" };
            ToolStripButton samplesButton = new ToolStripButton("Samples") { Name = "tsbSamples" };
            tools.Items.AddRange(new ToolStripItem[] { openButton, samplesButton });
            openItem.Click += (sender, e) => ChooseFolder();
            openButton.Click += (sender, e) => ChooseFolder();
            samplesItem.Click += (sender, e) => LoadFolder(SampleFiles.Create());
            samplesButton.Click += (sender, e) => LoadFolder(SampleFiles.Create());
            exitItem.Click += (sender, e) => Close();

            lvwFiles.Columns.Add("Name", 120);
            lvwFiles.Columns.Add("Size", 60, HorizontalAlignment.Right);
            lvwFiles.SelectedIndexChanged += (sender, e) =>
            {
                if (lvwFiles.SelectedItems.Count > 0)
                {
                    ShowFile(Path.Combine(folder, lvwFiles.SelectedItems[0].Text));
                }
            };
            SplitContainer split = new SplitContainer { Name = "split", Dock = DockStyle.Fill, FixedPanel = FixedPanel.Panel1 };
            split.Panel1.Controls.Add(lvwFiles);
            split.Panel2.Controls.Add(txtPreview);
            split.Panel2.Controls.Add(picPreview);
            split.Panel2.Controls.Add(lblInfo);
            StatusStrip status = new StatusStrip { Name = "status" };
            status.Items.Add(lblStatus);
            FormClosed += (sender, e) => ReleaseImage();
            Controls.Add(split);
            Controls.Add(tools);
            Controls.Add(menu);
            Controls.Add(status);
            MainMenuStrip = menu;
            split.SplitterDistance = 200;
        }

        private void ChooseFolder()
        {
            using FolderBrowserDialog dialog = new FolderBrowserDialog { Description = "Choose a folder to view" };
            if (dialog.ShowDialog(this) == DialogResult.OK)
            {
                LoadFolder(dialog.SelectedPath);
            }
        }

        internal void LoadFolder(string path)
        {
            ClearPreview();
            lvwFiles.Items.Clear();
            try
            {
                foreach (FileInfo info in new DirectoryInfo(path).GetFiles().OrderBy(f => f.Name, StringComparer.OrdinalIgnoreCase))
                {
                    if (IsSupported(info.Extension))
                    {
                        lvwFiles.Items.Add(new ListViewItem(new[] { info.Name, $"{info.Length} B" }));
                    }
                }

                folder = path;
                lblStatus.Text = $"{lvwFiles.Items.Count} supported file(s)";
            }
            catch (Exception ex) when (ex is IOException || ex is UnauthorizedAccessException)
            {
                lblStatus.Text = "The folder could not be read.";
            }
        }

        private static bool IsSupported(string extension) =>
            TextTypes.Contains(extension.ToLowerInvariant()) || ImageTypes.Contains(extension.ToLowerInvariant());

        private void ShowFile(string path)
        {
            ClearPreview();
            try
            {
                FileInfo info = new FileInfo(path);
                lblInfo.Text = $"{info.Name}\nType: {info.Extension.ToLowerInvariant()}, size: {info.Length} bytes\nChanged: {info.LastWriteTime:d}";
                if (info.Length > MaxBytes)
                {
                    lblStatus.Text = "Too large to preview.";
                    return;
                }

                if (TextTypes.Contains(info.Extension.ToLowerInvariant()))
                {
                    txtPreview.Text = File.ReadAllText(path);
                    txtPreview.Visible = true;
                    lblStatus.Text = "Text preview";
                }
                else
                {
                    // Copy the picture into memory so that the file is not kept locked.
                    using MemoryStream stream = new MemoryStream(File.ReadAllBytes(path));
                    using Image source = Image.FromStream(stream);
                    picPreview.Image = new Bitmap(source);
                    picPreview.Visible = true;
                    lblStatus.Text = $"Picture {source.Width} x {source.Height}";
                }
            }
            catch (ArgumentException)
            {
                lblStatus.Text = "This is not a valid picture.";
            }
            catch (Exception ex) when (ex is IOException || ex is UnauthorizedAccessException)
            {
                lblStatus.Text = "The file could not be read.";
            }
        }

        private void ClearPreview()
        {
            txtPreview.Clear();
            txtPreview.Visible = false;
            picPreview.Visible = false;
            ReleaseImage();
        }

        private void ReleaseImage()
        {
            Image? old = picPreview.Image;
            picPreview.Image = null;
            old?.Dispose();
        }
    }

    public static class SampleFiles
    {
        /// <summary>Writes harmless sample files into a new temporary folder and returns its path.</summary>
        public static string Create()
        {
            string folder = Path.Combine(Path.GetTempPath(), "viewer-samples");
            Directory.CreateDirectory(folder);
            File.WriteAllText(Path.Combine(folder, "welcome.txt"), "Welcome to the viewer.\r\nThese files were created by the program.");
            File.WriteAllText(Path.Combine(folder, "marks.csv"), "Asha,78\r\nRavi,64");
            File.WriteAllText(Path.Combine(folder, "broken.png"), "this is not a picture");
            using Bitmap picture = new Bitmap(160, 100);
            using (Graphics g = Graphics.FromImage(picture))
            {
                g.Clear(Color.SkyBlue);
                g.FillEllipse(Brushes.Gold, 110, 12, 30, 30);
                g.FillRectangle(Brushes.SeaGreen, 0, 70, 160, 30);
            }

            picture.Save(Path.Combine(folder, "scene.png"), System.Drawing.Imaging.ImageFormat.Png);
            return folder;
        }
    }
}
