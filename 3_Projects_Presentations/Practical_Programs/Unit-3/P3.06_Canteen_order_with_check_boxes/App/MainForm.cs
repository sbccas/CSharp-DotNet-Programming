using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace CanteenOrderWithCheckBoxes
{
    public class MainForm : Form
    {
        private readonly List<CheckBox> items = new List<CheckBox>();
        private readonly Label lblTotal = new Label { Name = "lblTotal", Location = new Point(12, 118), Size = new Size(250, 36) };

        public MainForm()
        {
            Text = "Canteen order";
            ClientSize = new Size(272, 196);
            (string Name, int Price)[] menu = { ("Tea", 10), ("Samosa", 15), ("Sandwich", 40), ("Juice", 30) };
            for (int i = 0; i < menu.Length; i++)
            {
                CheckBox box = new CheckBox { Name = "chk" + menu[i].Name, Text = $"{menu[i].Name} (Rs {menu[i].Price})", Tag = menu[i].Price, Location = new Point(12, 10 + i * 26), AutoSize = true };
                box.CheckedChanged += (sender, e) => ShowTotal();
                items.Add(box);
                Controls.Add(box);
            }

            Button btnClear = new Button { Name = "btnClear", Text = "Clear", Location = new Point(12, 160) };
            btnClear.Click += (sender, e) => items.ForEach(box => box.Checked = false);
            Controls.Add(lblTotal);
            Controls.Add(btnClear);
            ShowTotal();
        }

        private void ShowTotal()
        {
            int total = 0, count = 0;
            foreach (CheckBox box in items)
            {
                if (box.Checked)
                {
                    total += (int)box.Tag!;
                    count++;
                }
            }

            lblTotal.Text = $"{count} item(s), total Rs {total}";
        }
    }
}
