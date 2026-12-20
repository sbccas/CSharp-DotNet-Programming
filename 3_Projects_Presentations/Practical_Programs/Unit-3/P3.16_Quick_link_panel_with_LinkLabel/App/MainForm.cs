using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace QuickLinkPanelWithLinkLabel
{
    public class MainForm : Form
    {
        private readonly Label lblAddress = new Label { Name = "lblAddress", Location = new Point(12, 96), AutoSize = true, Text = "Click a link." };

        public MainForm()
        {
            Text = "Study links";
            ClientSize = new Size(300, 126);
            (string Name, string Caption, string Address)[] links =
            {
                ("lnkDocs", "C# documentation", "https://learn.microsoft.com/dotnet/csharp/"),
                ("lnkForms", "Windows Forms guide", "https://learn.microsoft.com/dotnet/desktop/winforms/"),
                ("lnkData", "ADO.NET overview", "https://learn.microsoft.com/dotnet/framework/data/adonet/"),
            };
            for (int i = 0; i < links.Length; i++)
            {
                LinkLabel link = new LinkLabel { Name = links[i].Name, Text = links[i].Caption, Tag = links[i].Address, Location = new Point(12, 12 + i * 26), AutoSize = true };
                link.LinkClicked += Link_LinkClicked;
                Controls.Add(link);
            }

            Controls.Add(lblAddress);
        }

        private void Link_LinkClicked(object? sender, LinkLabelLinkClickedEventArgs e)
        {
            LinkLabel link = (LinkLabel)sender!;
            link.LinkVisited = true;
            lblAddress.Text = (string)link.Tag!;
        }
    }
}
