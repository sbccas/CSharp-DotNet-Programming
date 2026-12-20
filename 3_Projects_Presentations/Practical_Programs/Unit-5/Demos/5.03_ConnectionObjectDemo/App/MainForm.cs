using System;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace ConnectionObjectDemo
{
    public class MainForm : Form
    {
        private readonly ListBox lstEvents = new ListBox { Name = "lstEvents", Location = new Point(12, 48), Size = new Size(396, 132) };
        private readonly Label lblState = new Label { Name = "lblState", Location = new Point(12, 188), Size = new Size(396, 48), Text = "Closed" };
        private readonly SqlConnection connection = new SqlConnection(Db.ConnectionString);

        public MainForm()
        {
            Text = "Connection object demo";
            ClientSize = new Size(420, 244);
            Button btnOpen = new Button { Name = "btnOpen", Text = "&Open", Location = new Point(12, 12) };
            Button btnClose = new Button { Name = "btnClose", Text = "&Close", Location = new Point(100, 12) };
            Button btnWrong = new Button { Name = "btnWrong", Text = "&Wrong server", Location = new Point(188, 12), Width = 110 };
            btnOpen.Click += btnOpen_Click;
            btnClose.Click += btnClose_Click;
            btnWrong.Click += btnWrong_Click;
            connection.StateChange += (sender, e) => lstEvents.Items.Add($"StateChange: {e.OriginalState} to {e.CurrentState}");
            FormClosed += (sender, e) => connection.Dispose();
            Controls.AddRange(new Control[] { btnOpen, btnClose, btnWrong, lstEvents, lblState });
        }

        private void btnOpen_Click(object? sender, EventArgs e)
        {
            if (connection.State == ConnectionState.Open)
            {
                lblState.Text = "Already open.";
                return;
            }

            try
            {
                connection.Open();
                SqlConnectionStringBuilder parts = new SqlConnectionStringBuilder(connection.ConnectionString);
                lblState.Text = $"Open. Windows authentication: {parts.IntegratedSecurity}.";
            }
            catch (SqlException ex)
            {
                lblState.Text = "Could not open: error " + ex.Number;
            }
        }

        private void btnClose_Click(object? sender, EventArgs e)
        {
            connection.Close();   // Closing a closed connection is not an error.
            lblState.Text = "Closed";
        }

        private void btnWrong_Click(object? sender, EventArgs e)
        {
            SqlConnectionStringBuilder wrong = new SqlConnectionStringBuilder(Db.ConnectionString)
            {
                DataSource = @"(localdb)\NoSuchInstance_CS403",
                ConnectTimeout = 2
            };
            try
            {
                using SqlConnection test = new SqlConnection(wrong.ConnectionString);
                test.Open();
                lblState.Text = "Unexpectedly opened.";
            }
            catch (SqlException)
            {
                lblState.Text = "The server could not be reached. The program continues.";
            }
        }
    }
}
