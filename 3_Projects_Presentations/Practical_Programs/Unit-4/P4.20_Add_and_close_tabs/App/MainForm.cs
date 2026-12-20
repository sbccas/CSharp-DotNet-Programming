using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace AddAndCloseTabs
{
    public class MainForm : Form
    {
        private readonly TabControl tabs = new TabControl { Name = "tabs", Dock = DockStyle.Fill };
        private int number;

        public MainForm()
        {
            Text = "Note tabs";
            ClientSize = new Size(320, 160);
            MenuStrip menu = new MenuStrip { Name = "menu" };
            ToolStripMenuItem notes = new ToolStripMenuItem("&Notes");
            ToolStripMenuItem add = new ToolStripMenuItem("&New tab") { Name = "mnuNew", ShortcutKeys = Keys.Control | Keys.T };
            ToolStripMenuItem close = new ToolStripMenuItem("&Close tab") { Name = "mnuClose", ShortcutKeys = Keys.Control | Keys.W };
            add.Click += (sender, e) => AddPage();
            close.Click += (sender, e) =>
            {
                if (tabs.TabPages.Count > 1)
                {
                    TabPage page = tabs.SelectedTab!;
                    tabs.TabPages.Remove(page);
                    page.Dispose();
                }
            };
            notes.DropDownItems.AddRange(new ToolStripItem[] { add, close });
            menu.Items.Add(notes);
            Controls.Add(tabs);
            Controls.Add(menu);
            MainMenuStrip = menu;
            AddPage();
        }

        private void AddPage()
        {
            TabPage page = new TabPage($"Note {++number}");
            page.Controls.Add(new TextBox { Multiline = true, Dock = DockStyle.Fill });
            tabs.TabPages.Add(page);
            tabs.SelectedTab = page;
        }
    }
}
