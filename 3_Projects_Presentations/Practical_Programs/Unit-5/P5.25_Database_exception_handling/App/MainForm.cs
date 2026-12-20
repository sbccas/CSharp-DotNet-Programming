using System;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace ExceptionHandling
{
    public class MainForm : Form
    {
        private readonly ComboBox cboCase = new ComboBox { Name = "cboCase", Location = new Point(12, 12), Width = 220, DropDownStyle = ComboBoxStyle.DropDownList };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(12, 48), Size = new Size(380, 60) };

        public MainForm()
        {
            Text = "Database errors";
            ClientSize = new Size(404, 116);
            cboCase.Items.AddRange(new object[] { "Duplicate key", "Check constraint", "Foreign key", "Unknown table", "Too long a wait" });
            cboCase.SelectedIndex = 0;
            Button btnTry = new Button { Name = "btnTry", Text = "&Try it", Location = new Point(244, 11) };
            btnTry.Click += btnTry_Click;
            Controls.AddRange(new Control[] { cboCase, btnTry, lblStatus });
        }

        // Each case is a fixed statement chosen from a list; the user cannot type SQL.
        private static string Sql(string name) => name switch
        {
            "Duplicate key" => "INSERT INTO dbo.Department VALUES (1, N'Again')",
            "Check constraint" => "UPDATE dbo.Student SET Marks = 500 WHERE RollNo = 101",
            "Foreign key" => "DELETE FROM dbo.Department WHERE DepartmentId = 1",
            "Unknown table" => "SELECT * FROM dbo.NoSuchTable",
            _ => "WAITFOR DELAY '00:00:05'"
        };

        private static string Friendly(SqlException ex) => ex.Number switch
        {
            2627 or 2601 => "That value already exists.",
            547 => "The change breaks a rule of the database.",
            208 => "A table is missing. Run the setup script.",
            -2 => "The database took too long to answer.",
            _ => "The database reported an error."
        };

        private void btnTry_Click(object? sender, EventArgs e)
        {
            try
            {
                using SqlConnection connection = new SqlConnection(Db.ConnectionString);
                using SqlCommand command = new SqlCommand(Sql((string)cboCase.SelectedItem!), connection) { CommandTimeout = 1 };
                connection.Open();
                command.ExecuteNonQuery();
                lblStatus.Text = "No error.";
            }
            catch (SqlException ex)
            {
                lblStatus.Text = $"{Friendly(ex)} (error {ex.Number})";
            }
        }
    }
}
