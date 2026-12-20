using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace FeePaymentModeWithRadioButtons
{
    public class MainForm : Form
    {
        private readonly RadioButton radCash = new RadioButton { Name = "radCash", Text = "Cash", Location = new Point(12, 10), AutoSize = true, Checked = true };
        private readonly RadioButton radCheque = new RadioButton { Name = "radCheque", Text = "Cheque", Location = new Point(12, 34), AutoSize = true };
        private readonly RadioButton radUpi = new RadioButton { Name = "radUpi", Text = "UPI", Location = new Point(12, 58), AutoSize = true };
        private readonly Label lblReference = new Label { Name = "lblReference", Location = new Point(12, 90), AutoSize = true };
        private readonly TextBox txtReference = new TextBox { Name = "txtReference", Location = new Point(12, 110), Width = 160 };
        private readonly Label lblResult = new Label { Name = "lblResult", Location = new Point(12, 176), AutoSize = true };

        public MainForm()
        {
            Text = "Fee payment";
            ClientSize = new Size(260, 204);
            Button btnConfirm = new Button { Name = "btnConfirm", Text = "Confirm", Location = new Point(12, 142) };
            btnConfirm.Click += btnConfirm_Click;
            foreach (RadioButton radio in new[] { radCash, radCheque, radUpi })
            {
                radio.CheckedChanged += (sender, e) => UpdateReference();
            }

            Controls.AddRange(new Control[] { radCash, radCheque, radUpi, lblReference, txtReference, btnConfirm, lblResult });
            UpdateReference();
        }

        private void UpdateReference()
        {
            lblReference.Text = radCheque.Checked ? "Cheque number" : "Transaction id";
            lblReference.Visible = txtReference.Visible = !radCash.Checked;
            txtReference.Clear();
        }

        private void btnConfirm_Click(object? sender, EventArgs e)
        {
            string mode = radCash.Checked ? "Cash" : radCheque.Checked ? "Cheque" : "UPI";
            if (!radCash.Checked && txtReference.Text.Trim().Length == 0)
            {
                lblResult.Text = $"Enter the {lblReference.Text.ToLower()}.";
                return;
            }

            lblResult.Text = radCash.Checked ? "Paid by Cash" : $"Paid by {mode}: {txtReference.Text.Trim()}";
        }
    }
}
