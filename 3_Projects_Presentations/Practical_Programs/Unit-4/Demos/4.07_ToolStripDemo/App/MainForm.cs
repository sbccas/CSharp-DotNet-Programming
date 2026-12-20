using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace ToolStripDemo
{
    public class MainForm : Form
    {
        private readonly TextBox txtName = new TextBox { Name = "txtName", Location = new Point(12, 48), Width = 200 };
        private readonly ListBox lstNames = new ListBox { Name = "lstNames", Location = new Point(12, 80), Size = new Size(316, 82) };

        public MainForm()
        {
            Text = "ToolStrip demo";
            ClientSize = new Size(340, 176);
            ToolStrip strip = new ToolStrip { Name = "strip" };
            ToolStripButton tsbAdd = new ToolStripButton { Name = "tsbAdd", Text = "Add", ToolTipText = "Add the name to the list", Enabled = false };
            ToolStripComboBox cboSize = new ToolStripComboBox { Name = "cboSize", DropDownStyle = ComboBoxStyle.DropDownList, ToolTipText = "Text size" };
            ToolStripButton tsbUpper = new ToolStripButton { Name = "tsbUpper", Text = "Upper", CheckOnClick = true, ToolTipText = "Add names in capitals" };
            cboSize.Items.AddRange(new object[] { "9", "12", "16" });
            cboSize.SelectedIndex = 0;

            txtName.TextChanged += (sender, e) => tsbAdd.Enabled = txtName.Text.Trim().Length > 0;
            tsbAdd.Click += (sender, e) =>
            {
                string name = txtName.Text.Trim();
                lstNames.Items.Add(tsbUpper.Checked ? name.ToUpper() : name);
                txtName.Clear();
            };
            cboSize.SelectedIndexChanged += (sender, e) => lstNames.Font = new Font(lstNames.Font.FontFamily, float.Parse((string)cboSize.SelectedItem!));

            strip.Items.AddRange(new ToolStripItem[] { tsbAdd, new ToolStripSeparator(), new ToolStripLabel("Size"), cboSize, tsbUpper });
            Controls.AddRange(new Control[] { txtName, lstNames, strip });
        }
    }
}
