using Microsoft.Data.SqlClient;

namespace StudentManagement
{
    internal sealed class ConnectionDialog : Form
    {
        private readonly TextBox txtServer = new TextBox { Name = "txtServer", Location = new Point(90, 12), Width = 280 };
        private readonly TextBox txtDatabase = new TextBox { Name = "txtDatabase", Location = new Point(90, 44), Width = 280 };
        private readonly Label lblTest = new Label { Name = "lblTest", Location = new Point(12, 112), Size = new Size(360, 40), Text = "Windows authentication is used." };

        public ConnectionDialog()
        {
            Text = "Database connection";
            ClientSize = new Size(384, 160);
            FormBorderStyle = FormBorderStyle.FixedDialog;
            MaximizeBox = false;
            MinimizeBox = false;
            StartPosition = FormStartPosition.CenterParent;
            SqlConnectionStringBuilder current = new SqlConnectionStringBuilder(ConnectionSettings.Current);
            txtServer.Text = current.DataSource;
            txtDatabase.Text = current.InitialCatalog;

            Button btnTest = new Button { Name = "btnTest", Text = "&Test", Location = new Point(90, 76) };
            Button btnSave = new Button { Name = "btnSaveConnection", Text = "&Save", Location = new Point(208, 76) };
            Button btnCancel = new Button { Name = "btnCancel", Text = "Cancel", Location = new Point(295, 76), DialogResult = DialogResult.Cancel };
            btnTest.Click += (sender, e) => Test();
            btnSave.Click += (sender, e) =>
            {
                if (txtServer.Text.Trim().Length == 0 || txtDatabase.Text.Trim().Length == 0)
                {
                    lblTest.Text = "Enter a server and a database.";
                    return;
                }

                ConnectionSettings.Save(txtServer.Text.Trim(), txtDatabase.Text.Trim());
                DialogResult = DialogResult.OK;
            };
            CancelButton = btnCancel;
            Controls.AddRange(new Control[]
            {
                new Label { Text = "Server", AutoSize = true, Location = new Point(12, 15) },
                new Label { Text = "Database", AutoSize = true, Location = new Point(12, 47) },
                txtServer, txtDatabase, btnTest, btnSave, btnCancel, lblTest
            });
        }

        private void Test() =>
            lblTest.Text = TestConnection(ConnectionSettings.Build(txtServer.Text.Trim(), txtDatabase.Text.Trim()));

        public static string TestConnection(string connectionString)
        {
            try
            {
                using SqlConnection connection = new SqlConnection(connectionString);
                connection.Open();
                return "Connection successful.";
            }
            catch (SqlException ex)
            {
                return "Connection failed. " + Ui.Friendly(ex);
            }
            catch (InvalidOperationException ex)
            {
                return ex.Message;
            }
        }
    }
}
