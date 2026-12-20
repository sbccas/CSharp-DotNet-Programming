using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace FormBasicsDemo
{
    public class MainForm : Form
    {
        private readonly TextBox txtName = new TextBox { Name = "txtName", Location = new Point(90, 17), Width = 220, TabIndex = 0, AccessibleName = "Student name" };
        private readonly ListBox lstLog = new ListBox { Name = "lstLog", Location = new Point(20, 95), Size = new Size(290, 100), TabIndex = 3 };

        public MainForm()
        {
            Name = "MainForm";
            Text = "Student Portal";
            ClientSize = new Size(330, 215);
            StartPosition = FormStartPosition.CenterScreen;

            Label lblName = new Label { Name = "lblName", Text = "&Name:", Location = new Point(20, 20), AutoSize = true };
            Button btnGreet = new Button { Name = "btnGreet", Text = "&Greet", Location = new Point(90, 55), TabIndex = 1 };
            Button btnClose = new Button { Name = "btnClose", Text = "Close", Location = new Point(185, 55), TabIndex = 2 };
            lstLog.Anchor = AnchorStyles.Top | AnchorStyles.Bottom | AnchorStyles.Left | AnchorStyles.Right;

            btnGreet.Click += BtnGreet_Click;
            btnClose.Click += (sender, e) => Close();

            Controls.AddRange(new Control[] { lblName, txtName, btnGreet, btnClose, lstLog });
            AcceptButton = btnGreet;   // Enter
            CancelButton = btnClose;   // Esc

            // Lifecycle events
            Load += (sender, e) => Log("Load");
            Shown += (sender, e) => Log("Shown");
            FormClosing += MainForm_FormClosing;
        }

        private void BtnGreet_Click(object? sender, EventArgs e)
        {
            if (txtName.Text.Trim().Length == 0)
            {
                Log("Name is required");
                txtName.Focus();
                return;
            }
            Button source = (Button)sender!;
            Log(source.Name + ": Hello, " + txtName.Text.Trim());
        }

        private void MainForm_FormClosing(object? sender, FormClosingEventArgs e)
        {
            Log("FormClosing, reason " + e.CloseReason);
        }

        private void Log(string message)
        {
            lstLog.Items.Add(message);
        }
    }
}
