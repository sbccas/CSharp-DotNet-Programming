using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace ReusableMarksEntryUserControl
{
    public class MainForm : Form
    {
        private readonly List<MarkBox> entries = new List<MarkBox>();
        private readonly Label lblTotal = new Label { Name = "lblTotal", Location = new Point(12, 110), AutoSize = true };

        public MainForm()
        {
            Text = "Marks entry";
            ClientSize = new Size(264, 138);
            string[] subjects = { "C#.NET", "Database", "Networks" };
            for (int i = 0; i < subjects.Length; i++)
            {
                MarkBox box = new MarkBox { Name = "mark" + i, Subject = subjects[i], Location = new Point(12, 8 + i * 32) };
                box.MarksChanged += (sender, e) => ShowTotal();
                entries.Add(box);
                Controls.Add(box);
            }

            Controls.Add(lblTotal);
            ShowTotal();
        }

        private void ShowTotal()
        {
            int total = 0;
            foreach (MarkBox box in entries)
            {
                if (box.Marks == null)
                {
                    lblTotal.Text = "Enter all marks (0 to 100).";
                    return;
                }

                total += box.Marks.Value;
            }

            lblTotal.Text = $"Total: {total} of 300";
        }
    }

    public class MarkBox : UserControl
    {
        private readonly Label caption = new Label { Location = new Point(0, 4), AutoSize = true };
        private readonly TextBox value = new TextBox { Name = "txtValue", Location = new Point(90, 0), Width = 60 };

        public MarkBox()
        {
            Size = new Size(160, 26);
            value.TextChanged += (sender, e) => MarksChanged?.Invoke(this, EventArgs.Empty);
            Controls.Add(caption);
            Controls.Add(value);
        }

        public event EventHandler? MarksChanged;

        [System.ComponentModel.DesignerSerializationVisibility(System.ComponentModel.DesignerSerializationVisibility.Hidden)]
        public string Subject
        {
            get => caption.Text;
            set => caption.Text = value;
        }

        public int? Marks => int.TryParse(value.Text, out int marks) && marks >= 0 && marks <= 100 ? marks : null;
    }
}
