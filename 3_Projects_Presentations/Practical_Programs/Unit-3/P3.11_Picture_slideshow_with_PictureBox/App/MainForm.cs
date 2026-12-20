using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace PictureSlideshowWithPictureBox
{
    public class MainForm : Form
    {
        private readonly PictureBox picView = new PictureBox { Name = "picView", Location = new Point(12, 12), Size = new Size(200, 120), BorderStyle = BorderStyle.FixedSingle };
        private readonly Label lblCaption = new Label { Name = "lblCaption", Location = new Point(12, 172), AutoSize = true };
        private readonly ComboBox cboMode = new ComboBox { Name = "cboMode", Location = new Point(12, 196), Width = 200, DropDownStyle = ComboBoxStyle.DropDownList };
        private readonly (string Name, Color Colour)[] slides = { ("Sunrise", Color.Orange), ("Garden", Color.SeaGreen), ("Sea", Color.SteelBlue) };
        private readonly List<Bitmap> pictures = new List<Bitmap>();
        private int index;

        public MainForm()
        {
            Text = "Slideshow";
            ClientSize = new Size(224, 232);
            foreach ((string _, Color colour) in slides)
            {
                Bitmap bitmap = new Bitmap(120, 80);
                using (Graphics g = Graphics.FromImage(bitmap))
                {
                    g.Clear(colour);
                    g.FillEllipse(Brushes.White, 40, 20, 40, 40);
                }

                pictures.Add(bitmap);
            }

            Button btnPrevious = new Button { Name = "btnPrevious", Text = "Previous", Location = new Point(12, 140) };
            Button btnNext = new Button { Name = "btnNext", Text = "Next", Location = new Point(137, 140) };
            btnPrevious.Click += (sender, e) => ShowSlide(index - 1);
            btnNext.Click += (sender, e) => ShowSlide(index + 1);
            cboMode.Items.AddRange(new object[] { PictureBoxSizeMode.CenterImage, PictureBoxSizeMode.StretchImage, PictureBoxSizeMode.Zoom });
            cboMode.SelectedIndexChanged += (sender, e) => picView.SizeMode = (PictureBoxSizeMode)cboMode.SelectedItem!;
            cboMode.SelectedIndex = 0;
            FormClosed += (sender, e) => pictures.ForEach(picture => picture.Dispose());
            Controls.AddRange(new Control[] { picView, btnPrevious, btnNext, lblCaption, cboMode });
            ShowSlide(0);
        }

        private void ShowSlide(int position)
        {
            index = (position + slides.Length) % slides.Length;
            picView.Image = pictures[index];
            lblCaption.Text = $"{index + 1} of {slides.Length}: {slides[index].Name}";
        }
    }
}
