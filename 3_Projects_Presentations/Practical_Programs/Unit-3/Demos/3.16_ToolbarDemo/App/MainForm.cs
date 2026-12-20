using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace ToolbarDemo
{
    public class MainForm : Form
    {
        private readonly TextBox txtNote = new TextBox { Name = "txtNote", Multiline = true, Dock = DockStyle.Fill };
        private readonly Label lblLast = new Label { Name = "lblLast", Dock = DockStyle.Bottom, Height = 22, Text = "Last command: none" };

        public MainForm()
        {
            Text = "Toolbar demo";
            ClientSize = new Size(330, 160);
            ToolStrip tlsMain = new ToolStrip { Name = "tlsMain" };
            ToolStripButton tsbNew = new ToolStripButton { Name = "tsbNew", Text = "New", ToolTipText = "Start a new note" };
            ToolStripButton tsbBold = new ToolStripButton { Name = "tsbBold", Text = "Bold", CheckOnClick = true, ToolTipText = "Bold on or off" };
            ToolStripButton tsbClear = new ToolStripButton { Name = "tsbClear", Text = "Clear", ToolTipText = "Remove the text" };
            tsbNew.Click += (sender, e) => txtNote.Text = "New note";
            tsbBold.CheckedChanged += (sender, e) => txtNote.Font = new Font(txtNote.Font, tsbBold.Checked ? FontStyle.Bold : FontStyle.Regular);
            tsbClear.Click += (sender, e) => txtNote.Clear();
            tlsMain.ItemClicked += (sender, e) => lblLast.Text = "Last command: " + e.ClickedItem!.Text;
            tlsMain.Items.AddRange(new ToolStripItem[] { tsbNew, tsbBold, new ToolStripSeparator(), tsbClear });

            // The control added last is docked first: add the filling control before the edges.
            Controls.Add(txtNote);
            Controls.Add(lblLast);
            Controls.Add(tlsMain);
        }
    }
}
