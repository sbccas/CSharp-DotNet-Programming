using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace CheckBoxDemo
{
    public class MainForm : Form
    {
        private readonly CheckBox chkTea = new CheckBox { Name = "chkTea", Text = "Tea (15)", Tag = 15, Location = new Point(20, 20), AutoSize = true };
        private readonly CheckBox chkSamosa = new CheckBox { Name = "chkSamosa", Text = "Samosa (20)", Tag = 20, Location = new Point(20, 48), AutoSize = true };
        private readonly CheckBox chkSandwich = new CheckBox { Name = "chkSandwich", Text = "Sandwich (45)", Tag = 45, Location = new Point(20, 76), AutoSize = true };
        private readonly CheckBox chkAgree = new CheckBox { Name = "chkAgree", Text = "I will collect the order", Location = new Point(20, 145), AutoSize = true };
        private readonly Label lblTotal = new Label { Name = "lblTotal", Location = new Point(20, 112), AutoSize = true, Text = "Total: 0" };
        private readonly Button btnOrder = new Button { Name = "btnOrder", Text = "Order", Location = new Point(20, 180), Enabled = false };

        public MainForm()
        {
            Text = "CheckBox demo";
            ClientSize = new Size(250, 220);
            foreach (CheckBox box in new[] { chkTea, chkSamosa, chkSandwich })
            {
                box.CheckedChanged += Item_CheckedChanged;
                Controls.Add(box);
            }
            chkAgree.CheckedChanged += (sender, e) => btnOrder.Enabled = chkAgree.Checked;
            btnOrder.Click += (sender, e) => lblTotal.Text = "Order placed. Pay " + CurrentTotal();
            Controls.AddRange(new Control[] { lblTotal, chkAgree, btnOrder });
        }

        private int CurrentTotal()
        {
            int total = 0;
            foreach (CheckBox box in new[] { chkTea, chkSamosa, chkSandwich })
            {
                if (box.Checked) { total += (int)box.Tag!; }
            }
            return total;
        }

        private void Item_CheckedChanged(object? sender, EventArgs e)
        {
            lblTotal.Text = "Total: " + CurrentTotal();
        }
    }
}
