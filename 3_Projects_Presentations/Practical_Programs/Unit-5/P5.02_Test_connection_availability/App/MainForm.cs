using System;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace TestConnection
{
    public class MainForm : Form
    {
        private readonly TextBox txtServer = new TextBox { Name = "txtServer", Location = new Point(12, 30), Width = 260 };
        private readonly Button btnTest = new Button { Name = "btnTest", Text = "&Test", Location = new Point(284, 29) };
        private readonly Label lblResult = new Label { Name = "lblResult", Location = new Point(12, 66), Size = new Size(350, 48), Text = "Press Test." };

        public MainForm()
        {
            Text = "Test connection availability";
            ClientSize = new Size(374, 124);
            Label lblServer = new Label { Name = "lblServer", Text = "Server:", AutoSize = true, Location = new Point(12, 10) };
            txtServer.Text = new SqlConnectionStringBuilder(Db.ConnectionString).DataSource;
            btnTest.Click += btnTest_Click;
            Controls.AddRange(new Control[] { lblServer, txtServer, btnTest, lblResult });
        }

        private async void btnTest_Click(object? sender, EventArgs e)
        {
            string server = txtServer.Text.Trim();
            if (server.Length == 0)
            {
                lblResult.Text = "Enter a server name.";
                return;
            }

            // The builder keeps a typed value from adding other settings to the connection string.
            SqlConnectionStringBuilder settings = new SqlConnectionStringBuilder(Db.ConnectionString)
            {
                DataSource = server,
                ConnectTimeout = 3
            };
            btnTest.Enabled = false;
            lblResult.Text = "Testing...";
            try
            {
                using SqlConnection connection = new SqlConnection(settings.ConnectionString);
                await connection.OpenAsync();
                lblResult.Text = "The server is available.";
            }
            catch (SqlException)
            {
                lblResult.Text = "The server is not available. Check the name and that the server is running.";
            }
            finally
            {
                btnTest.Enabled = true;
            }
        }
    }
}
