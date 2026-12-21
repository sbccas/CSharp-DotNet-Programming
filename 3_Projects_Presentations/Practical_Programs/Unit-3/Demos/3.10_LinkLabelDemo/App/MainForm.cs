using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace LinkLabelDemo
{
    public class MainForm : Form
    {
        private readonly LinkLabel lnkHelp = new LinkLabel { Name = "lnkHelp", Text = "Show help", Location = new Point(20, 20), AutoSize = true };
        private readonly LinkLabel lnkDocs = new LinkLabel { Name = "lnkDocs", Text = "Read the Windows Forms documentation", Location = new Point(20, 55), AutoSize = true };
        private readonly Label lblMessage = new Label { Name = "lblMessage", Location = new Point(20, 95), AutoSize = true, Text = "No link used yet" };

        /// <summary>What opening an address does. A test may replace it so that no browser is started.</summary>
        [System.ComponentModel.DesignerSerializationVisibility(System.ComponentModel.DesignerSerializationVisibility.Hidden)]
        public Action<string> OpenAddress { get; set; } = address =>
            System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo(address) { UseShellExecute = true });

        public MainForm()
        {
            Text = "LinkLabel demo";
            ClientSize = new Size(320, 130);
            lnkDocs.LinkArea = new LinkArea(9, 27);   // "Windows Forms documentation"
            lnkDocs.Links[0].LinkData = "https://learn.microsoft.com/en-us/dotnet/desktop/winforms/";

            lnkHelp.LinkClicked += (sender, e) =>
            {
                lblMessage.Text = "Help: fill the form and press Save.";
                lnkHelp.LinkVisited = true;
            };
            lnkDocs.LinkClicked += LnkDocs_LinkClicked;
            Controls.AddRange(new Control[] { lnkHelp, lnkDocs, lblMessage });
        }

        private void LnkDocs_LinkClicked(object? sender, LinkLabelLinkClickedEventArgs e)
        {
            string address = e.Link?.LinkData as string ?? "";
            if (!address.StartsWith("https://", StringComparison.Ordinal))
            {
                lblMessage.Text = "Only https addresses are opened";
                return;
            }
            OpenAddress(address);
            lnkDocs.LinkVisited = true;
            lblMessage.Text = "Opening the documentation";
        }
    }
}
