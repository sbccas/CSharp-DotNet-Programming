using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace TableLayoutPanelDemo
{
    public class MainForm : Form
    {
        private readonly TextBox txtName = new TextBox { Name = "txtName", Anchor = AnchorStyles.Left | AnchorStyles.Right };
        private readonly TextBox txtAddress = new TextBox { Name = "txtAddress", Multiline = true, Dock = DockStyle.Fill };
        private readonly Label lblResult = new Label { Name = "lblResult", AutoSize = true, Anchor = AnchorStyles.Left };

        public MainForm()
        {
            Text = "TableLayoutPanel demo";
            ClientSize = new Size(320, 200);
            MinimumSize = new Size(280, 200);

            TableLayoutPanel table = new TableLayoutPanel { Name = "table", Dock = DockStyle.Fill, ColumnCount = 2, RowCount = 4, Padding = new Padding(8) };
            table.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute, 70));
            table.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100));
            table.RowStyles.Add(new RowStyle(SizeType.AutoSize));
            table.RowStyles.Add(new RowStyle(SizeType.Percent, 100));
            table.RowStyles.Add(new RowStyle(SizeType.AutoSize));
            table.RowStyles.Add(new RowStyle(SizeType.AutoSize));

            Button btnSave = new Button { Name = "btnSave", Text = "Save" };
            Button btnClear = new Button { Name = "btnClear", Text = "Clear" };
            FlowLayoutPanel buttons = new FlowLayoutPanel { AutoSize = true, Anchor = AnchorStyles.Right };
            buttons.Controls.AddRange(new Control[] { btnSave, btnClear });
            btnSave.Click += (sender, e) => lblResult.Text = txtName.Text.Trim().Length == 0 ? "Enter a name." : "Saved " + txtName.Text.Trim();
            btnClear.Click += (sender, e) =>
            {
                txtName.Clear();
                txtAddress.Clear();
                lblResult.Text = "";
            };

            table.Controls.Add(new Label { Text = "Name", AutoSize = true, Anchor = AnchorStyles.Left }, 0, 0);
            table.Controls.Add(txtName, 1, 0);
            table.Controls.Add(new Label { Text = "Address", AutoSize = true }, 0, 1);
            table.Controls.Add(txtAddress, 1, 1);
            table.Controls.Add(lblResult, 1, 2);
            table.Controls.Add(buttons, 0, 3);
            table.SetColumnSpan(buttons, 2);
            Controls.Add(table);
        }
    }
}
