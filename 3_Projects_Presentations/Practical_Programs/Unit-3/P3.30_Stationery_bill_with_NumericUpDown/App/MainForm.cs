using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Windows.Forms;

namespace StationeryBillWithNumericUpDown
{
    public class MainForm : Form
    {
        private readonly ComboBox cboItem = new ComboBox { Name = "cboItem", Location = new Point(12, 12), Width = 130, DropDownStyle = ComboBoxStyle.DropDownList };
        private readonly NumericUpDown numQuantity = new NumericUpDown { Name = "numQuantity", Location = new Point(150, 12), Width = 50, Minimum = 1, Maximum = 20 };
        private readonly ListView lvwBill = new ListView { Name = "lvwBill", Location = new Point(12, 44), Size = new Size(270, 100), View = View.Details };
        private readonly Label lblTotal = new Label { Name = "lblTotal", Location = new Point(110, 156), AutoSize = true };
        private readonly decimal[] prices = { 45.50m, 8m, 120m };
        private decimal total;

        public MainForm()
        {
            Text = "Stationery bill";
            ClientSize = new Size(296, 186);
            cboItem.Items.AddRange(new object[] { "Notebook", "Pen", "File" });
            cboItem.SelectedIndex = 0;
            lvwBill.Columns.Add("Item", 110);
            lvwBill.Columns.Add("Qty", 50);
            lvwBill.Columns.Add("Amount", 90, HorizontalAlignment.Right);
            Button btnAdd = new Button { Name = "btnAdd", Text = "Add", Location = new Point(207, 11) };
            Button btnNew = new Button { Name = "btnNew", Text = "New bill", Location = new Point(12, 152) };
            btnAdd.Click += (sender, e) =>
            {
                decimal amount = prices[cboItem.SelectedIndex] * numQuantity.Value;
                ListViewItem line = new ListViewItem(cboItem.Text);
                line.SubItems.Add(numQuantity.Value.ToString());
                line.SubItems.Add(amount.ToString("F2"));
                lvwBill.Items.Add(line);
                total += amount;
                ShowTotal();
            };
            btnNew.Click += (sender, e) =>
            {
                lvwBill.Items.Clear();
                total = 0;
                ShowTotal();
            };
            Controls.AddRange(new Control[] { cboItem, numQuantity, btnAdd, lvwBill, btnNew, lblTotal });
            ShowTotal();
        }

        private void ShowTotal() => lblTotal.Text = $"Total: Rs {total:F2}";
    }
}
