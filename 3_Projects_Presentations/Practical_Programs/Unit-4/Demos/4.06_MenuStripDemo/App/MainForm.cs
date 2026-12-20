using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Windows.Forms;

namespace MenuStripDemo
{
    public class MainForm : Form
    {
        private readonly TextBox txtNote = new TextBox { Name = "txtNote", Multiline = true, Dock = DockStyle.Fill, Text = "Sample note" };

        public MainForm()
        {
            Text = "MenuStrip demo";
            ClientSize = new Size(340, 180);

            MenuStrip menu = new MenuStrip { Name = "menu" };
            ToolStripMenuItem mnuFile = new ToolStripMenuItem("&File");
            ToolStripMenuItem mnuNew = new ToolStripMenuItem("&New") { Name = "mnuNew", ShortcutKeys = Keys.Control | Keys.N };
            ToolStripMenuItem mnuExit = new ToolStripMenuItem("E&xit") { Name = "mnuExit" };
            ToolStripMenuItem mnuEdit = new ToolStripMenuItem("&Edit");
            ToolStripMenuItem mnuClear = new ToolStripMenuItem("C&lear") { Name = "mnuClear" };
            ToolStripMenuItem mnuView = new ToolStripMenuItem("&View");
            ToolStripMenuItem mnuWrap = new ToolStripMenuItem("&Word wrap") { Name = "mnuWrap", CheckOnClick = true, Checked = true };

            mnuNew.Click += (sender, e) => txtNote.Text = "New note";
            mnuExit.Click += (sender, e) => Close();
            mnuClear.Click += (sender, e) => txtNote.Clear();
            mnuWrap.CheckedChanged += (sender, e) => txtNote.WordWrap = mnuWrap.Checked;

            mnuFile.DropDownItems.AddRange(new ToolStripItem[] { mnuNew, new ToolStripSeparator(), mnuExit });
            mnuEdit.DropDownItems.Add(mnuClear);
            mnuView.DropDownItems.Add(mnuWrap);
            menu.Items.AddRange(new ToolStripItem[] { mnuFile, mnuEdit, mnuView });

            ContextMenuStrip context = new ContextMenuStrip();
            ToolStripMenuItem ctxUpper = new ToolStripMenuItem("Make upper case") { Name = "ctxUpper" };
            ctxUpper.Click += (sender, e) => txtNote.Text = txtNote.Text.ToUpper();
            context.Items.Add(ctxUpper);
            context.Opening += (sender, e) => ctxUpper.Enabled = txtNote.TextLength > 0;
            txtNote.ContextMenuStrip = context;

            Controls.Add(txtNote);
            Controls.Add(menu);
            MainMenuStrip = menu;
        }
    }
}
