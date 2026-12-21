using System;
using System.Data;
using System.Data.OleDb;
using System.Drawing;
using System.IO;
using System.Windows.Forms;

namespace OleDbDataProviderDemo
{
    public class MainForm : Form
    {
        private const string Provider = "Microsoft.ACE.OLEDB.12.0";
        private readonly TextBox txtTitle = new TextBox { Name = "txtTitle", Location = new Point(12, 48), Width = 200, Text = "Programming in C#" };
        private readonly ListBox lstBooks = new ListBox { Name = "lstBooks", Location = new Point(12, 82), Size = new Size(396, 108) };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(12, 198), Size = new Size(396, 40), Text = "Create the sample database first." };

        /// <summary>The Access database file used by this program.</summary>
        [System.ComponentModel.DesignerSerializationVisibility(System.ComponentModel.DesignerSerializationVisibility.Hidden)]
        public string DatabasePath { get; set; } =
            Environment.GetEnvironmentVariable("CS403_ACCESS") ?? Path.Combine(AppContext.BaseDirectory, "cs403_library.accdb");

        public MainForm()
        {
            Text = "OLE DB data provider demo";
            ClientSize = new Size(420, 246);
            Button btnCreate = new Button { Name = "btnCreate", Text = "&Create database", Location = new Point(12, 12), Width = 130 };
            Button btnAdd = new Button { Name = "btnAdd", Text = "&Add book", Location = new Point(220, 47) };
            btnCreate.Click += btnCreate_Click;
            btnAdd.Click += btnAdd_Click;
            Controls.AddRange(new Control[] { btnCreate, txtTitle, btnAdd, lstBooks, lblStatus });
        }

        private string ConnectionString => $"Provider={Provider};Data Source={DatabasePath}";

        private void btnCreate_Click(object? sender, EventArgs e)
        {
            if (File.Exists(DatabasePath))
            {
                lblStatus.Text = "The database is already there.";
                ShowBooks();
                return;
            }

            try
            {
                // ADOX (part of the Access database engine) creates an empty .accdb file.
                Type type = Type.GetTypeFromProgID("ADOX.Catalog")
                    ?? throw new InvalidOperationException("ADOX is not installed.");
                dynamic catalog = Activator.CreateInstance(type)!;
                catalog.Create(ConnectionString);
                catalog.ActiveConnection.Close();

                using OleDbConnection connection = new OleDbConnection(ConnectionString);
                connection.Open();
                using OleDbCommand command = new OleDbCommand(
                    "CREATE TABLE Book (BookId AUTOINCREMENT PRIMARY KEY, Title TEXT(80) NOT NULL)", connection);
                command.ExecuteNonQuery();
                lblStatus.Text = "Database created.";
                ShowBooks();
            }
            catch (Exception ex) when (ex is OleDbException || ex is InvalidOperationException
                || ex is System.Runtime.InteropServices.COMException)
            {
                lblStatus.Text = "The Access Database Engine of the same bitness is needed: " + ex.Message;
            }
        }

        private void btnAdd_Click(object? sender, EventArgs e)
        {
            string title = txtTitle.Text.Trim();
            if (title.Length == 0 || title.Length > 80)
            {
                lblStatus.Text = "Enter a title of 1 to 80 characters.";
                return;
            }

            try
            {
                using OleDbConnection connection = new OleDbConnection(ConnectionString);
                // OLE DB uses ? placeholders: parameters are matched by ORDER, not by name.
                using OleDbCommand command = new OleDbCommand("INSERT INTO Book (Title) VALUES (?)", connection);
                command.Parameters.Add("Title", OleDbType.VarWChar, 80).Value = title;
                connection.Open();
                command.ExecuteNonQuery();
                lblStatus.Text = "Book added.";
                ShowBooks(connection);   // the same connection sees its own change at once
            }
            catch (Exception ex) when (ex is OleDbException || ex is InvalidOperationException)
            {
                lblStatus.Text = "The book was not added: " + ex.Message;
            }
        }

        private void ShowBooks()
        {
            using OleDbConnection connection = new OleDbConnection(ConnectionString);
            connection.Open();
            ShowBooks(connection);
        }

        private void ShowBooks(OleDbConnection connection)
        {
            using OleDbCommand command = new OleDbCommand("SELECT BookId, Title FROM Book ORDER BY BookId", connection);
            using OleDbDataReader reader = command.ExecuteReader();
            lstBooks.Items.Clear();
            while (reader.Read())
            {
                lstBooks.Items.Add($"{reader.GetInt32(0)}. {reader.GetString(1)}");
            }
        }
    }
}
