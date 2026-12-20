using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Windows.Forms;

namespace InterfaceCustomisationUtility
{
    public class MainForm : Form
    {
        private readonly Label lblPreview = new Label { Name = "lblPreview", Text = "Preview text", Location = new Point(12, 12), Size = new Size(300, 60), BorderStyle = BorderStyle.FixedSingle, TextAlign = ContentAlignment.MiddleCenter, BackColor = Color.White };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(12, 116), AutoSize = true };

        public MainForm()
        {
            Text = "Customise";
            ClientSize = new Size(324, 142);
            string[] names = { "btnFont", "btnColour", "btnSave", "btnLoad" };
            string[] texts = { "Font...", "Colour...", "Save...", "Load..." };
            EventHandler[] handlers = { ChooseFont, ChooseColour, SaveClick, LoadClick };
            for (int i = 0; i < 4; i++)
            {
                Button button = new Button { Name = names[i], Text = texts[i], Location = new Point(12 + i * 76, 82), Width = 72 };
                button.Click += handlers[i];
                Controls.Add(button);
            }

            Controls.Add(lblPreview);
            Controls.Add(lblStatus);
        }

        private void ChooseFont(object? sender, EventArgs e)
        {
            using FontDialog dialog = new FontDialog { Font = lblPreview.Font, MaxSize = 24 };
            if (dialog.ShowDialog(this) == DialogResult.OK) lblPreview.Font = dialog.Font;
        }

        private void ChooseColour(object? sender, EventArgs e)
        {
            using ColorDialog dialog = new ColorDialog { Color = lblPreview.BackColor };
            if (dialog.ShowDialog(this) == DialogResult.OK) lblPreview.BackColor = dialog.Color;
        }

        private void SaveClick(object? sender, EventArgs e)
        {
            using SaveFileDialog dialog = new SaveFileDialog { Filter = "Settings (*.txt)|*.txt", FileName = "settings.txt" };
            if (dialog.ShowDialog(this) == DialogResult.OK) SaveSettings(dialog.FileName);
        }

        private void LoadClick(object? sender, EventArgs e)
        {
            using OpenFileDialog dialog = new OpenFileDialog { Filter = "Settings (*.txt)|*.txt" };
            if (dialog.ShowDialog(this) == DialogResult.OK) LoadSettings(dialog.FileName);
        }

        internal void SaveSettings(string path)
        {
            File.WriteAllLines(path, new[] { lblPreview.Font.Name, lblPreview.Font.Size.ToString(System.Globalization.CultureInfo.InvariantCulture), lblPreview.BackColor.ToArgb().ToString() });
            lblStatus.Text = "Settings saved.";
        }

        internal void LoadSettings(string path)
        {
            string[] lines = File.ReadAllLines(path);
            if (lines.Length == 3 && float.TryParse(lines[1], System.Globalization.NumberStyles.Float, System.Globalization.CultureInfo.InvariantCulture, out float size) && size >= 6 && size <= 24 && int.TryParse(lines[2], out int argb))
            {
                lblPreview.Font = new Font(lines[0], size);
                lblPreview.BackColor = Color.FromArgb(argb);
                lblStatus.Text = "Settings loaded.";
            }
            else
            {
                lblStatus.Text = "The settings file is not valid.";
            }
        }
    }
}
