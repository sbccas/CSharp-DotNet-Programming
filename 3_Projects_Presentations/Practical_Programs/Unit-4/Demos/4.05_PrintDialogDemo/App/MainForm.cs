using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;
using System.Drawing.Printing;

namespace PrintDialogDemo
{
    public class MainForm : Form
    {
        private readonly TextBox txtReport = new TextBox { Name = "txtReport", Multiline = true, ScrollBars = ScrollBars.Vertical, Location = new Point(12, 12), Size = new Size(336, 100), Text = "Marks report\r\nAsha 78\r\nRavi 64\r\nMeera 91" };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(12, 154), Size = new Size(336, 20), Text = "Ready" };
        private readonly PrintDocument document = new PrintDocument { DocumentName = "Marks report" };
        private int nextLine;

        public MainForm()
        {
            Text = "PrintDialog demo";
            ClientSize = new Size(360, 184);
            Button btnPrint = new Button { Name = "btnPrint", Text = "&Print...", Location = new Point(12, 120) };
            Button btnPreview = new Button { Name = "btnPreview", Text = "Pre&view...", Location = new Point(100, 120) };
            document.BeginPrint += (sender, e) => nextLine = 0;
            document.PrintPage += document_PrintPage;
            btnPrint.Click += btnPrint_Click;
            btnPreview.Click += (sender, e) =>
            {
                using PrintPreviewDialog preview = new PrintPreviewDialog { Document = document };
                preview.ShowDialog(this);
            };
            Controls.AddRange(new Control[] { txtReport, btnPrint, btnPreview, lblStatus });
        }

        private void btnPrint_Click(object? sender, EventArgs e)
        {
            using PrintDialog dialog = new PrintDialog { Document = document, UseEXDialog = true };
            if (dialog.ShowDialog(this) != DialogResult.OK)
            {
                lblStatus.Text = "Printing cancelled.";
                return;
            }

            try
            {
                document.Print();
                lblStatus.Text = "Sent to " + document.PrinterSettings.PrinterName;
            }
            catch (InvalidPrinterException ex)
            {
                lblStatus.Text = ex.Message;
            }
        }

        private void document_PrintPage(object sender, PrintPageEventArgs e)
        {
            using Font font = new Font("Segoe UI", 12);
            string[] lines = txtReport.Lines;
            float height = font.GetHeight(e.Graphics!);
            float y = e.MarginBounds.Top;

            while (nextLine < lines.Length && y + height <= e.MarginBounds.Bottom)
            {
                e.Graphics!.DrawString(lines[nextLine], font, Brushes.Black, e.MarginBounds.Left, y);
                y += height;
                nextLine++;
            }

            e.HasMorePages = nextLine < lines.Length;
        }

        /// <summary>Draw the pages in memory, without a printer, and count them.</summary>
        public int CountPages()
        {
            PreviewPrintController controller = new PreviewPrintController();
            PrintController previous = document.PrintController;
            document.PrintController = controller;
            try
            {
                document.Print();
                return controller.GetPreviewPageInfo().Length;
            }
            finally
            {
                document.PrintController = previous;
            }
        }
    }
}
