using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace PizzaOrderWithGroupBoxes
{
    public class MainForm : Form
    {
        private readonly GroupBox grpSize = new GroupBox { Name = "grpSize", Text = "Size", Location = new Point(12, 8), Size = new Size(110, 100) };
        private readonly GroupBox grpBase = new GroupBox { Name = "grpBase", Text = "Base", Location = new Point(128, 8), Size = new Size(110, 100) };
        private readonly GroupBox grpToppings = new GroupBox { Name = "grpToppings", Text = "Toppings", Location = new Point(244, 8), Size = new Size(110, 100) };
        private readonly Label lblPrice = new Label { Name = "lblPrice", Location = new Point(12, 118), AutoSize = true };

        public MainForm()
        {
            Text = "Pizza order";
            ClientSize = new Size(366, 144);
            Add(grpSize, new RadioButton(), "radSmall", "Small", 120, 0).Checked = true;
            Add(grpSize, new RadioButton(), "radMedium", "Medium", 180, 1);
            Add(grpSize, new RadioButton(), "radLarge", "Large", 240, 2);
            Add(grpBase, new RadioButton(), "radThin", "Thin", 0, 0).Checked = true;
            Add(grpBase, new RadioButton(), "radCheese", "Cheese", 40, 1);
            Add(grpToppings, new CheckBox(), "chkCorn", "Corn", 30, 0);
            Add(grpToppings, new CheckBox(), "chkOnion", "Onion", 30, 1);
            Add(grpToppings, new CheckBox(), "chkPaneer", "Paneer", 30, 2);
            Controls.AddRange(new Control[] { grpSize, grpBase, grpToppings, lblPrice });
            ShowPrice();
        }

        private T Add<T>(GroupBox group, T option, string name, string text, int price, int row) where T : ButtonBase
        {
            option.Name = name;
            option.Text = text;
            option.Tag = price;
            option.Location = new Point(10, 20 + row * 24);
            option.AutoSize = true;
            if (option is RadioButton radio) radio.CheckedChanged += (sender, e) => ShowPrice();
            if (option is CheckBox box) box.CheckedChanged += (sender, e) => ShowPrice();
            group.Controls.Add(option);
            return option;
        }

        private void ShowPrice()
        {
            int total = 0;
            foreach (GroupBox group in new[] { grpSize, grpBase, grpToppings })
            {
                foreach (Control control in group.Controls)
                {
                    if (control is RadioButton { Checked: true } || control is CheckBox { Checked: true })
                    {
                        total += (int)control.Tag!;
                    }
                }
            }

            lblPrice.Text = $"Price: Rs {total}";
        }
    }
}
