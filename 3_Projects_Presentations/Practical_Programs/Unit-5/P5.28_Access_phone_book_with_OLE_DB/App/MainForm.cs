using System;
using System.Data;
using System.Data.OleDb;
using System.Drawing;
using System.IO;
using System.Windows.Forms;

namespace AccessPhoneBook
{
    public class MainForm : Form
    {
        private readonly TextBox txtName = new TextBox { Name = "txtName", Location = new Point(70, 12), Width = 180, MaxLength = 50 };
        private readonly TextBox txtPhone = new TextBox { Name = "txtPhone", Location = new Point(70, 44), Width = 180, MaxLength = 15 };
        private readonly DataGridView dgvBook = new DataGridView { Name = "dgvBook", Location = new Point(12, 110), Size = new Size(400, 120), ReadOnly = true, AllowUserToAddRows = false, AutoSizeColumnsMode = DataGridViewAutoSizeColumnsMode.Fill };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(12, 238), Size = new Size(400, 36) };

        [System.ComponentModel.DesignerSerializationVisibility(System.ComponentModel.DesignerSerializationVisibility.Hidden)]
        public string DatabasePath { get; set; } =
            Environment.GetEnvironmentVariable("CS403_ACCESS") ?? Path.Combine(AppContext.BaseDirectory, "cs403_phonebook.accdb");

        private string ConnectionString => $"Provider=Microsoft.ACE.OLEDB.12.0;Data Source={DatabasePath}";

        public MainForm()
        {
            Text = "Access phone book";
            ClientSize = new Size(424, 282);
            Controls.Add(new Label { Text = "Name:", AutoSize = true, Location = new Point(12, 15) });
            Controls.Add(new Label { Text = "Phone:", AutoSize = true, Location = new Point(12, 47) });
            AddButton("btnOpen", "&Open book", 12, () => OpenBook());
            AddButton("btnAdd", "&Add", 110, () => Change("INSERT INTO Contact (FullName, Phone) VALUES (?, ?)", "added", txtName.Text.Trim(), txtPhone.Text.Trim()));
            AddButton("btnUpdate", "&Update", 208, () => Change("UPDATE Contact SET Phone = ? WHERE FullName = ?", "updated", txtPhone.Text.Trim(), txtName.Text.Trim()));
            AddButton("btnDelete", "&Delete", 306, () => Change("DELETE FROM Contact WHERE FullName = ?", "deleted", txtName.Text.Trim()));
            Controls.AddRange(new Control[] { txtName, txtPhone, dgvBook, lblStatus });
        }

        private void AddButton(string name, string text, int left, Action action)
        {
            Button button = new Button { Name = name, Text = text, Location = new Point(left, 76), Width = 92 };
            button.Click += (sender, e) =>
            {
                try { action(); }
                catch (Exception ex) when (ex is OleDbException || ex is InvalidOperationException
                    || ex is System.Runtime.InteropServices.COMException)
                {
                    lblStatus.Text = "Database problem: " + ex.Message;
                }
            };
            Controls.Add(button);
        }

        private void OpenBook()
        {
            if (!File.Exists(DatabasePath))
            {
                dynamic catalog = Activator.CreateInstance(Type.GetTypeFromProgID("ADOX.Catalog")
                    ?? throw new InvalidOperationException("The Access Database Engine is not installed."))!;
                catalog.Create(ConnectionString);
                catalog.ActiveConnection.Close();
                using OleDbConnection setup = new OleDbConnection(ConnectionString);
                setup.Open();
                new OleDbCommand("CREATE TABLE Contact (FullName TEXT(50) PRIMARY KEY, Phone TEXT(15) NOT NULL)", setup).ExecuteNonQuery();
            }

            using OleDbConnection connection = new OleDbConnection(ConnectionString);
            connection.Open();
            ShowRows(connection, "Book opened");
        }

        // Parameters are positional: values are given in the order of the question marks.
        private void Change(string sql, string verb, params string[] values)
        {
            if (Array.Exists(values, v => v.Length == 0))
            {
                lblStatus.Text = "Fill the boxes first.";
                return;
            }

            using OleDbConnection connection = new OleDbConnection(ConnectionString);
            using OleDbCommand command = new OleDbCommand(sql, connection);
            for (int i = 0; i < values.Length; i++)
            {
                command.Parameters.Add("p" + i, OleDbType.VarWChar, 50).Value = values[i];
            }

            connection.Open();
            int rows = command.ExecuteNonQuery();
            ShowRows(connection, $"{rows} contact(s) {verb}");
        }

        private void ShowRows(OleDbConnection connection, string message)
        {
            using OleDbDataAdapter adapter = new OleDbDataAdapter("SELECT FullName, Phone FROM Contact ORDER BY FullName", connection);
            DataTable table = new DataTable();
            adapter.Fill(table);
            dgvBook.DataSource = table;
            lblStatus.Text = $"{message}. {table.Rows.Count} in the book.";
        }
    }
}
