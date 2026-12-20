using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace ContactListWithSplitView
{
    public class MainForm : Form
    {
        private readonly SplitContainer split = new SplitContainer { Name = "split", Dock = DockStyle.Fill };
        private readonly ListBox lstContacts = new ListBox { Name = "lstContacts", Dock = DockStyle.Fill };
        private readonly Label lblDetails = new Label { Name = "lblDetails", Dock = DockStyle.Fill, Padding = new Padding(8), Text = "Select a contact." };

        public MainForm()
        {
            Text = "Contacts";
            ClientSize = new Size(360, 140);
            lstContacts.Items.AddRange(new object[] { new Contact("Asha", 12, "Surat"), new Contact("Ravi", 27, "Navsari"), new Contact("Meera", 33, "Bardoli") });
            lstContacts.SelectedIndexChanged += (sender, e) =>
            {
                if (lstContacts.SelectedItem is Contact contact)
                {
                    lblDetails.Text = $"{contact.Name}\nRoll {contact.Roll}\n{contact.City}";
                }
            };
            split.Panel1.Controls.Add(lstContacts);
            split.Panel2.Controls.Add(lblDetails);
            Controls.Add(split);
            split.Panel1MinSize = 90;
            split.SplitterDistance = 120;
        }
    }

    public record Contact(string Name, int Roll, string City)
    {
        public override string ToString() => Name;
    }
}
