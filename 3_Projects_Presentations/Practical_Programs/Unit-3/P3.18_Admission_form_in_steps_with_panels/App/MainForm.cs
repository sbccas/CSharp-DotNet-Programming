using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace AdmissionFormInStepsWithPanels
{
    public class MainForm : Form
    {
        private readonly Panel pnlStep1 = new Panel { Name = "pnlStep1", Dock = DockStyle.Fill };
        private readonly Panel pnlStep2 = new Panel { Name = "pnlStep2", Dock = DockStyle.Fill, Visible = false };
        private readonly TextBox txtName = new TextBox { Name = "txtName", Location = new Point(12, 34), Width = 200 };
        private readonly Label lblMessage = new Label { Name = "lblMessage", Location = new Point(12, 100), AutoSize = true };
        private readonly Label lblConfirm = new Label { Name = "lblConfirm", Location = new Point(12, 14), AutoSize = true };

        public MainForm()
        {
            Text = "Admission";
            ClientSize = new Size(260, 130);
            Button btnNext = new Button { Name = "btnNext", Text = "Next", Location = new Point(12, 66) };
            Button btnBack = new Button { Name = "btnBack", Text = "Back", Location = new Point(12, 66) };
            btnNext.Click += (sender, e) =>
            {
                if (txtName.Text.Trim().Length == 0)
                {
                    lblMessage.Text = "Enter the name first.";
                    return;
                }

                lblMessage.Text = "";
                lblConfirm.Text = $"Step 2 of 2: confirm {txtName.Text.Trim()}";
                ShowStep(2);
            };
            btnBack.Click += (sender, e) => ShowStep(1);
            pnlStep1.Controls.Add(new Label { Text = "Step 1 of 2: name", Location = new Point(12, 12), AutoSize = true });
            pnlStep1.Controls.AddRange(new Control[] { txtName, btnNext, lblMessage });
            pnlStep2.Controls.AddRange(new Control[] { lblConfirm, btnBack });
            Controls.Add(pnlStep1);
            Controls.Add(pnlStep2);
        }

        private void ShowStep(int step)
        {
            pnlStep1.Visible = step == 1;
            pnlStep2.Visible = step == 2;
        }
    }
}
