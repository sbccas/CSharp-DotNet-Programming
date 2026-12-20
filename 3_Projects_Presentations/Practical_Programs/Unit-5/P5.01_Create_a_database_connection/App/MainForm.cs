using System;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace CreateConnection
{
    public class MainForm : Form
    {
        private readonly Button btnConnect = new Button { Name = "btnConnect", Text = "&Connect", Location = new Point(12, 12) };
        private readonly Label lblResult = new Label { Name = "lblResult", Location = new Point(12, 48), Size = new Size(360, 60), Text = "Not connected." };

        public MainForm()
        {
            Text = "Create a database connection";
            ClientSize = new Size(384, 120);
            btnConnect.Click += btnConnect_Click;
            Controls.AddRange(new Control[] { btnConnect, lblResult });
        }

        private void btnConnect_Click(object? sender, EventArgs e)
        {
            try
            {
                using SqlConnection connection = new SqlConnection(Db.ConnectionString);
                connection.Open();
                lblResult.Text = $"Connected: state is {connection.State}. The database has the expected prefix: "
                    + connection.Database.StartsWith("CS403_", StringComparison.Ordinal);
            }
            catch (SqlException ex)
            {
                lblResult.Text = "Connection failed, error " + ex.Number + ".";
            }
        }
    }
}
