using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Windows.Forms;

namespace MenuDrivenCalculator
{
    public class MainForm : Form
    {
        private readonly TextBox txtFirst = new TextBox { Name = "txtFirst", Location = new Point(12, 40), Width = 100 };
        private readonly TextBox txtSecond = new TextBox { Name = "txtSecond", Location = new Point(124, 40), Width = 100 };
        private readonly Label lblResult = new Label { Name = "lblResult", Location = new Point(12, 76), AutoSize = true };

        public MainForm()
        {
            Text = "Menu calculator";
            ClientSize = new Size(236, 108);
            MenuStrip menu = new MenuStrip { Name = "menu" };
            ToolStripMenuItem file = new ToolStripMenuItem("&File");
            ToolStripMenuItem exit = new ToolStripMenuItem("E&xit") { Name = "mnuExit" };
            exit.Click += (sender, e) => Close();
            file.DropDownItems.Add(exit);
            ToolStripMenuItem operation = new ToolStripMenuItem("&Operation");
            (string Name, string Text, char Sign, Keys Keys)[] items =
            {
                ("mnuAdd", "&Add", '+', Keys.Control | Keys.D1),
                ("mnuSubtract", "&Subtract", '-', Keys.Control | Keys.D2),
                ("mnuMultiply", "&Multiply", '*', Keys.Control | Keys.D3),
                ("mnuDivide", "&Divide", '/', Keys.Control | Keys.D4),
            };
            foreach (var item in items)
            {
                ToolStripMenuItem entry = new ToolStripMenuItem(item.Text) { Name = item.Name, Tag = item.Sign, ShortcutKeys = item.Keys };
                entry.Click += Operation_Click;
                operation.DropDownItems.Add(entry);
            }

            menu.Items.AddRange(new ToolStripItem[] { file, operation });
            Controls.AddRange(new Control[] { txtFirst, txtSecond, lblResult, menu });
            MainMenuStrip = menu;
        }

        private void Operation_Click(object? sender, EventArgs e)
        {
            if (!double.TryParse(txtFirst.Text, out double a) || !double.TryParse(txtSecond.Text, out double b))
            {
                lblResult.Text = "Enter two numbers.";
                return;
            }

            char sign = (char)((ToolStripMenuItem)sender!).Tag!;
            if (sign == '/' && b == 0)
            {
                lblResult.Text = "Cannot divide by zero.";
                return;
            }

            double result = sign switch { '+' => a + b, '-' => a - b, '*' => a * b, _ => a / b };
            lblResult.Text = $"{a} {sign} {b} = {result}";
        }
    }
}
