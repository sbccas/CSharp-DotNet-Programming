using System;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace ProcedureTransfer
{
    public class MainForm : Form
    {
        private readonly NumericUpDown nudFrom = new NumericUpDown { Name = "nudFrom", Location = new Point(80, 12), Width = 70, Minimum = 1, Maximum = 9, Value = 1 };
        private readonly NumericUpDown nudTo = new NumericUpDown { Name = "nudTo", Location = new Point(80, 44), Width = 70, Minimum = 1, Maximum = 9, Value = 2 };
        private readonly TextBox txtAmount = new TextBox { Name = "txtAmount", Location = new Point(80, 76), Width = 90 };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(12, 146), Size = new Size(350, 48) };

        public MainForm()
        {
            Text = "Stored procedure transfer";
            ClientSize = new Size(374, 204);
            string[] captions = { "From:", "To:", "Amount:" };
            for (int i = 0; i < captions.Length; i++)
            {
                Controls.Add(new Label { Text = captions[i], AutoSize = true, Location = new Point(12, 15 + i * 32) });
            }

            Button btnTransfer = new Button { Name = "btnTransfer", Text = "&Transfer", Location = new Point(80, 110) };
            btnTransfer.Click += btnTransfer_Click;
            Controls.AddRange(new Control[] { nudFrom, nudTo, txtAmount, btnTransfer, lblStatus });
        }

        private void btnTransfer_Click(object? sender, EventArgs e)
        {
            if (!decimal.TryParse(txtAmount.Text, out decimal amount))
            {
                lblStatus.Text = "Enter an amount.";
                return;
            }

            try
            {
                using SqlConnection connection = new SqlConnection(Db.ConnectionString);
                using SqlCommand command = new SqlCommand("dbo.usp_TransferFee", connection) { CommandType = CommandType.StoredProcedure };
                command.Parameters.Add("@FromAccount", SqlDbType.Int).Value = (int)nudFrom.Value;
                command.Parameters.Add("@ToAccount", SqlDbType.Int).Value = (int)nudTo.Value;
                command.Parameters.Add("@Amount", SqlDbType.Decimal).Value = amount;
                connection.Open();
                command.ExecuteNonQuery();
                lblStatus.Text = "Transfer completed.";
            }
            catch (SqlException ex) when (ex.Number >= 50000)
            {
                lblStatus.Text = ex.Message;   // messages written for users inside the procedure
            }
            catch (SqlException ex) when (ex.Number == 547)
            {
                lblStatus.Text = "The balance is too small.";
            }
            catch (SqlException ex)
            {
                lblStatus.Text = "Database error " + ex.Number + ".";
            }
        }
    }
}
