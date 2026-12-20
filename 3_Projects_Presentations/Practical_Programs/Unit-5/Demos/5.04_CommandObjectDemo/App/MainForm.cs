using System;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace CommandObjectDemo
{
    public class MainForm : Form
    {
        private readonly TextBox txtCity = new TextBox { Name = "txtCity", Location = new Point(12, 12), Width = 130, Text = "Surat" };
        private readonly ListBox lstRows = new ListBox { Name = "lstRows", Location = new Point(12, 82), Size = new Size(396, 100) };
        private readonly Label lblResult = new Label { Name = "lblResult", Location = new Point(12, 192), Size = new Size(396, 40), Text = "Ready" };

        public MainForm()
        {
            Text = "Command object demo";
            ClientSize = new Size(420, 240);
            Button btnScalar = new Button { Name = "btnScalar", Text = "&Count", Location = new Point(12, 46) };
            Button btnReader = new Button { Name = "btnReader", Text = "&List", Location = new Point(100, 46) };
            Button btnNonQuery = new Button { Name = "btnNonQuery", Text = "&Add bonus", Location = new Point(188, 46), Width = 100 };
            btnScalar.Click += (sender, e) => Run(Count);
            btnReader.Click += (sender, e) => Run(List);
            btnNonQuery.Click += (sender, e) => Run(AddBonus);
            Controls.AddRange(new Control[] { txtCity, btnScalar, btnReader, btnNonQuery, lstRows, lblResult });
        }

        private void Run(Action<SqlConnection> work)
        {
            try
            {
                using SqlConnection connection = new SqlConnection(Db.ConnectionString);
                connection.Open();
                work(connection);
            }
            catch (SqlException ex)
            {
                lblResult.Text = "Database error: " + ex.Message;
            }
        }

        // The city typed by the user is sent as a parameter. It is never joined into the SQL text.
        private SqlCommand ForCity(string sql, SqlConnection connection)
        {
            SqlCommand command = new SqlCommand(sql, connection) { CommandTimeout = 15 };
            command.Parameters.Add("@City", SqlDbType.NVarChar, 40).Value = txtCity.Text.Trim();
            return command;
        }

        private void Count(SqlConnection connection)
        {
            using SqlCommand command = ForCity("SELECT COUNT(*) FROM dbo.Student WHERE City = @City", connection);
            int count = (int)command.ExecuteScalar()!;
            lblResult.Text = $"ExecuteScalar: {count} student(s).";
        }

        private void List(SqlConnection connection)
        {
            using SqlCommand command = ForCity(
                "SELECT FullName FROM dbo.Student WHERE City = @City ORDER BY FullName", connection);
            using SqlDataReader reader = command.ExecuteReader();
            lstRows.Items.Clear();
            while (reader.Read())
            {
                lstRows.Items.Add(reader.GetString(0));
            }

            lblResult.Text = $"ExecuteReader: {lstRows.Items.Count} row(s).";
        }

        private void AddBonus(SqlConnection connection)
        {
            using SqlCommand command = ForCity(
                "UPDATE dbo.Student SET Marks = Marks + 1 WHERE City = @City AND Marks < 100", connection);
            int changed = command.ExecuteNonQuery();
            lblResult.Text = $"ExecuteNonQuery: {changed} row(s) changed.";
        }
    }
}
