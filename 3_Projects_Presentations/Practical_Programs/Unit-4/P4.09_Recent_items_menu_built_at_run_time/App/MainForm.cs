using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Windows.Forms;

namespace RecentItemsMenuBuiltAtRunTime
{
    public class MainForm : Form
    {
        private readonly TextBox txtTopic = new TextBox { Name = "txtTopic", Location = new Point(12, 40), Width = 170 };
        private readonly ToolStripMenuItem mnuRecent = new ToolStripMenuItem("&Recent") { Name = "mnuRecent", Enabled = false };
        private readonly List<string> recent = new List<string>();

        public MainForm()
        {
            Text = "Recent topics";
            ClientSize = new Size(280, 80);
            MenuStrip menu = new MenuStrip { Name = "menu" };
            ToolStripMenuItem file = new ToolStripMenuItem("&File");
            file.DropDownItems.Add(mnuRecent);
            menu.Items.Add(file);
            Button btnAdd = new Button { Name = "btnAdd", Text = "Add", Location = new Point(190, 39) };
            btnAdd.Click += (sender, e) => Remember(txtTopic.Text.Trim());
            Controls.AddRange(new Control[] { txtTopic, btnAdd, menu });
            MainMenuStrip = menu;
        }

        private void Remember(string topic)
        {
            if (topic.Length == 0)
            {
                return;
            }

            recent.Remove(topic);
            recent.Insert(0, topic);
            if (recent.Count > 3)
            {
                recent.RemoveAt(3);
            }

            mnuRecent.DropDownItems.Clear();
            foreach (string entry in recent)
            {
                ToolStripMenuItem item = new ToolStripMenuItem(entry);
                item.Click += (sender, e) => txtTopic.Text = item.Text;
                mnuRecent.DropDownItems.Add(item);
            }

            mnuRecent.Enabled = true;
            txtTopic.Clear();
        }
    }
}
