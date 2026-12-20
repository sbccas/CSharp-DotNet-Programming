using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace MarksListPrinter
{
    public class MainForm : Form
    {
        private readonly ListBox lstMarks = new ListBox { Name = "lstMarks", Location = new Point(12, 12), Size = new Size(240, 110) };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(12, 166), AutoSize = true };
        private int next;

        public MainForm()
        {
            Text = "Print marks";
            ClientSize = new Size(264, 192);
            for (int i = 1; i <= 60; i++)
            {
                lstMarks.Items.Add($"Student {i:00}: {40 + i * 7 % 55} marks");
            }

            Button btnPrint = new Button { Name = "btnPrint", Text = "Print...", Location = new Point(12, 132) };
            btnPrint.Click += btnPrint_Click;
            Controls.AddRange(new Control[] { lstMarks, btnPrint, lblStatus });
        }

        private void btnPrint_Click(object? sender, EventArgs e)
        {
            using System.Drawing.Printing.PrintDocument document = CreateDocument();
            using PrintDialog dialog = new PrintDialog { Document = document, UseEXDialog = true };
            if (dialog.ShowDialog(this) == DialogResult.OK)
            {
                document.Print();
                lblStatus.Text = "Sent to the printer.";
            }
            else
            {
                lblStatus.Text = "Printing cancelled.";
            }
        }

        internal System.Drawing.Printing.PrintDocument CreateDocument()
        {
            var document = new System.Drawing.Printing.PrintDocument();
            document.BeginPrint += (sender, e) => next = 0;
            document.PrintPage += (sender, e) =>
            {
                for (int line = 0; line < 25 && next < lstMarks.Items.Count; line++, next++)
                {
                    e.Graphics!.DrawString((string)lstMarks.Items[next], Font, Brushes.Black, e.MarginBounds.Left, e.MarginBounds.Top + line * 22);
                }

                e.HasMorePages = next < lstMarks.Items.Count;
            };
            return document;
        }
    }
}
