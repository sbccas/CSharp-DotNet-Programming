using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace ShapeListToolbar
{
    public class MainForm : Form
    {
        private readonly ListBox lstShapes = new ListBox { Name = "lstShapes", Dock = DockStyle.Fill };
        private readonly ToolStripButton tsbUndo = new ToolStripButton { Name = "tsbUndo", Text = "Undo", Enabled = false };

        public MainForm()
        {
            Text = "Shapes";
            ClientSize = new Size(280, 140);
            ToolStrip strip = new ToolStrip { Name = "strip" };
            foreach (string shape in new[] { "Circle", "Square", "Triangle" })
            {
                ToolStripButton button = new ToolStripButton { Name = "tsb" + shape, Text = shape };
                button.Click += (sender, e) =>
                {
                    lstShapes.Items.Add(button.Text!);
                    tsbUndo.Enabled = true;
                };
                strip.Items.Add(button);
            }

            tsbUndo.Click += (sender, e) =>
            {
                lstShapes.Items.RemoveAt(lstShapes.Items.Count - 1);
                tsbUndo.Enabled = lstShapes.Items.Count > 0;
            };
            strip.Items.Add(new ToolStripSeparator());
            strip.Items.Add(tsbUndo);
            Controls.Add(lstShapes);
            Controls.Add(strip);
        }
    }
}
