using System;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace TransactionTransfer
{
    public class MainForm : Form
    {
        private readonly TextBox txtAmount = new TextBox { Name = "txtAmount", Location = new Point(80, 12), Width = 100 };
        private readonly CheckBox chkFail = new CheckBox { Name = "chkFail", Text = "Simulate a failure after the first update", Location = new Point(12, 44), AutoSize = true };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(12, 110), Size = new Size(350, 48) };

        public MainForm()
        {
            Text = "Transaction";
            ClientSize = new Size(374, 166);
            Controls.Add(new Label { Text = "Amount:", AutoSize = true, Location = new Point(12, 15) });
            Button btnTransfer = new Button { Name = "btnTransfer", Text = "&Transfer 1 to 2", Location = new Point(12, 72), Width = 120 };
            btnTransfer.Click += btnTransfer_Click;
            Controls.AddRange(new Control[] { txtAmount, chkFail, btnTransfer, lblStatus });
        }

        private static void Change(SqlConnection connection, SqlTransaction transaction, int account, decimal amount)
        {
            using SqlCommand command = new SqlCommand(
                "UPDATE dbo.Account SET Balance = Balance + @Amount WHERE AccountId = @Id", connection, transaction);
            command.Parameters.Add("@Amount", SqlDbType.Decimal).Value = amount;
            command.Parameters.Add("@Id", SqlDbType.Int).Value = account;
            if (command.ExecuteNonQuery() != 1)
            {
                throw new InvalidOperationException("Account not found.");
            }
        }

        private void btnTransfer_Click(object? sender, EventArgs e)
        {
            if (!decimal.TryParse(txtAmount.Text, out decimal amount) || amount <= 0)
            {
                lblStatus.Text = "Enter an amount above zero.";
                return;
            }

            try
            {
                using SqlConnection connection = new SqlConnection(Db.ConnectionString);
                connection.Open();
                using SqlTransaction transaction = connection.BeginTransaction();
                try
                {
                    Change(connection, transaction, 2, amount);    // add first, so a rollback is easy to see
                    if (chkFail.Checked) { throw new InvalidOperationException("Simulated failure."); }
                    Change(connection, transaction, 1, -amount);   // the CHECK constraint refuses a negative balance
                    transaction.Commit();
                    lblStatus.Text = "Committed: both balances changed.";
                }
                catch (Exception ex) when (ex is SqlException || ex is InvalidOperationException)
                {
                    transaction.Rollback();
                    lblStatus.Text = "Rolled back: neither balance changed.";
                }
            }
            catch (SqlException ex)
            {
                lblStatus.Text = "Database error " + ex.Number + ".";
            }
        }
    }
}
