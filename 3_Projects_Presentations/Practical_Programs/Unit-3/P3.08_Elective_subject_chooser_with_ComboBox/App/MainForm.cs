using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace ElectiveSubjectChooserWithComboBox
{
    public class MainForm : Form
    {
        private readonly ComboBox cboElective = new ComboBox { Name = "cboElective", Location = new Point(12, 12), Width = 180, DropDownStyle = ComboBoxStyle.DropDownList };
        private readonly TextBox txtNew = new TextBox { Name = "txtNew", Location = new Point(12, 48), Width = 180 };
        private readonly Label lblResult = new Label { Name = "lblResult", Location = new Point(12, 86), AutoSize = true };

        public MainForm()
        {
            Text = "Electives";
            ClientSize = new Size(284, 114);
            cboElective.Items.AddRange(new object[] { "Web design", "Python", "Cyber security" });
            cboElective.SelectedIndexChanged += (sender, e) => lblResult.Text = $"{cboElective.SelectedIndex + 1} of {cboElective.Items.Count}: {cboElective.SelectedItem}";
            Button btnAdd = new Button { Name = "btnAdd", Text = "Add", Location = new Point(198, 47) };
            btnAdd.Click += btnAdd_Click;
            Controls.AddRange(new Control[] { cboElective, txtNew, btnAdd, lblResult });
        }

        private void btnAdd_Click(object? sender, EventArgs e)
        {
            string name = txtNew.Text.Trim();
            if (name.Length == 0 || cboElective.FindStringExact(name) >= 0)
            {
                lblResult.Text = "Type a new elective.";
                return;
            }

            cboElective.SelectedIndex = cboElective.Items.Add(name);
            txtNew.Clear();
        }
    }
}
