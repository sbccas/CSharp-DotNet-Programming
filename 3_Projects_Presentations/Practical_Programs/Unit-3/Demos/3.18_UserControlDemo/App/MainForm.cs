using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace UserControlDemo
{
    public class MainForm : Form
    {
        private readonly List<MarkEntry> entries = new List<MarkEntry>();
        private readonly Label lblTotal = new Label { Name = "lblTotal", Location = new Point(20, 130), AutoSize = true };

        public MainForm()
        {
            Text = "User control demo";
            ClientSize = new Size(300, 165);
            string[] subjects = { "C#.NET", "DBMS", "Java" };
            for (int i = 0; i < subjects.Length; i++)
            {
                MarkEntry entry = new MarkEntry { Name = "entry" + (i + 1), Subject = subjects[i], Location = new Point(15, 15 + i * 36) };
                entry.MarkChanged += (sender, e) => ShowTotal();
                entries.Add(entry);
                Controls.Add(entry);
            }
            Controls.Add(lblTotal);
            ShowTotal();
        }

        private void ShowTotal()
        {
            int total = 0, missing = 0;
            foreach (MarkEntry entry in entries)
            {
                if (entry.Mark.HasValue) { total += entry.Mark.Value; }
                else { missing++; }
            }
            lblTotal.Text = missing == 0 ? "Total: " + total + " of " + entries.Count * 100 : "Marks missing or invalid: " + missing;
        }
    }

    /// <summary>A reusable user control: a caption and a box for marks from 0 to 100.</summary>
    public class MarkEntry : UserControl
    {
        private readonly Label lblSubject = new Label { Name = "lblSubject", Location = new Point(3, 7), Width = 100 };
        private readonly TextBox txtMark = new TextBox { Name = "txtMark", Location = new Point(110, 4), Width = 60, MaxLength = 3 };

        public MarkEntry()
        {
            Size = new Size(180, 32);
            txtMark.TextChanged += (sender, e) => MarkChanged?.Invoke(this, EventArgs.Empty);
            Controls.Add(lblSubject);
            Controls.Add(txtMark);
        }

        public event EventHandler? MarkChanged;

        [System.ComponentModel.DesignerSerializationVisibility(System.ComponentModel.DesignerSerializationVisibility.Visible)]
        public string Subject
        {
            get => lblSubject.Text;
            set => lblSubject.Text = value;
        }

        /// <summary>The mark, or null when the box does not hold a number from 0 to 100.</summary>
        public int? Mark => int.TryParse(txtMark.Text, out int mark) && mark >= 0 && mark <= 100 ? mark : null;
    }
}
