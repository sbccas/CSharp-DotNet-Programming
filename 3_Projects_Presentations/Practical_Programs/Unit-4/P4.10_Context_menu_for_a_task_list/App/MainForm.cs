using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace ContextMenuForATaskList
{
    public class MainForm : Form
    {
        private readonly ListBox lstTasks = new ListBox { Name = "lstTasks", Dock = DockStyle.Fill };
        private readonly ContextMenuStrip context = new ContextMenuStrip();

        public MainForm()
        {
            Text = "Tasks";
            ClientSize = new Size(260, 120);
            lstTasks.Items.AddRange(new object[] { "Read unit 4", "Write practical", "Revise menus" });
            ToolStripMenuItem done = new ToolStripMenuItem("Mark done") { Name = "mnuDone" };
            ToolStripMenuItem delete = new ToolStripMenuItem("Delete") { Name = "mnuDelete" };
            context.Items.AddRange(new ToolStripItem[] { done, delete });
            context.Opening += (sender, e) => done.Enabled = delete.Enabled = lstTasks.SelectedIndex >= 0;
            done.Click += (sender, e) =>
            {
                int i = lstTasks.SelectedIndex;
                if (i >= 0 && !((string)lstTasks.Items[i]).StartsWith("[done] "))
                {
                    lstTasks.Items[i] = "[done] " + lstTasks.Items[i];
                }
            };
            delete.Click += (sender, e) =>
            {
                if (lstTasks.SelectedItem != null && MessageBox.Show($"Delete {lstTasks.SelectedItem}?", "Delete task", MessageBoxButtons.YesNo) == DialogResult.Yes)
                {
                    lstTasks.Items.RemoveAt(lstTasks.SelectedIndex);
                }
            };
            lstTasks.ContextMenuStrip = context;
            Controls.Add(lstTasks);
        }
    }
}
