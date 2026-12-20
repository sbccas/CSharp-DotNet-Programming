using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Windows.Forms;

namespace PictureBoxDemo
{
    public class MainForm : Form
    {
        private readonly PictureBox picView = new PictureBox { Name = "picView", Location = new Point(20, 20), Size = new Size(200, 150), BorderStyle = BorderStyle.FixedSingle, SizeMode = PictureBoxSizeMode.Zoom };
        private readonly ComboBox cboMode = new ComboBox { Name = "cboMode", Location = new Point(230, 20), Width = 120, DropDownStyle = ComboBoxStyle.DropDownList };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(20, 180), AutoSize = true, Text = "Sample picture drawn in code" };

        public MainForm()
        {
            Text = "PictureBox demo";
            ClientSize = new Size(370, 210);
            picView.Image = DrawSample();
            foreach (PictureBoxSizeMode mode in new[] { PictureBoxSizeMode.Normal, PictureBoxSizeMode.StretchImage, PictureBoxSizeMode.CenterImage, PictureBoxSizeMode.Zoom })
            {
                cboMode.Items.Add(mode);
            }
            cboMode.SelectedItem = PictureBoxSizeMode.Zoom;
            cboMode.SelectedIndexChanged += (sender, e) => picView.SizeMode = (PictureBoxSizeMode)cboMode.SelectedItem!;
            Controls.AddRange(new Control[] { picView, cboMode, lblStatus });
        }

        // The picture is drawn by the program, so no image file or licence is needed.
        private static Bitmap DrawSample()
        {
            Bitmap bitmap = new Bitmap(120, 80);
            using Graphics g = Graphics.FromImage(bitmap);
            g.Clear(Color.SkyBlue);
            g.FillEllipse(Brushes.Gold, 85, 8, 24, 24);
            g.FillRectangle(Brushes.SeaGreen, 0, 55, 120, 25);
            g.FillPolygon(Brushes.SlateGray, new[] { new Point(10, 55), new Point(45, 20), new Point(80, 55) });
            return bitmap;
        }

        public void LoadPicture(string path)
        {
            try
            {
                byte[] bytes = File.ReadAllBytes(path);
                using MemoryStream stream = new MemoryStream(bytes);
                using Image temporary = Image.FromStream(stream);
                Image? old = picView.Image;
                picView.Image = new Bitmap(temporary);
                old?.Dispose();
                lblStatus.Text = "Loaded " + Path.GetFileName(path) + " (" + picView.Image.Width + " x " + picView.Image.Height + ")";
            }
            catch (Exception ex) when (ex is IOException || ex is ArgumentException)
            {
                lblStatus.Text = "Could not load " + Path.GetFileName(path);
            }
        }
    }
}
