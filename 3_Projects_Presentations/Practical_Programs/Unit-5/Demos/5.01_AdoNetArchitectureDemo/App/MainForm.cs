using System;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace AdoNetArchitectureDemo
{
    public class MainForm : Form
    {
        private readonly ListBox lstOutput = new ListBox { Name = "lstOutput", Location = new Point(12, 48), Size = new Size(396, 164) };
        private readonly Label lblState = new Label { Name = "lblState", Location = new Point(12, 222), Size = new Size(396, 40), Text = "Choose a way of reading the data." };

        public MainForm()
        {
            Text = "ADO.NET architecture demo";
            ClientSize = new Size(420, 270);
            Button btnConnected = new Button { Name = "btnConnected", Text = "&Connected", Location = new Point(12, 12), Width = 120 };
            Button btnDisconnected = new Button { Name = "btnDisconnected", Text = "&Disconnected", Location = new Point(140, 12), Width = 120 };
            btnConnected.Click += btnConnected_Click;
            btnDisconnected.Click += btnDisconnected_Click;
            Controls.AddRange(new Control[] { btnConnected, btnDisconnected, lstOutput, lblState });
        }

        // Connected: the connection stays open while the rows are read one by one.
        private void btnConnected_Click(object? sender, EventArgs e)
        {
            lstOutput.Items.Clear();
            try
            {
                using SqlConnection connection = new SqlConnection(Db.ConnectionString);
                using SqlCommand command = new SqlCommand(
                    "SELECT RollNo, FullName FROM dbo.Student ORDER BY RollNo", connection);
                connection.Open();
                using SqlDataReader reader = command.ExecuteReader();
                ConnectionState whileReading = connection.State;
                while (reader.Read())
                {
                    lstOutput.Items.Add($"{reader.GetInt32(0)} {reader.GetString(1)}");
                }

                lblState.Text = $"DataReader: connection was {whileReading} while {lstOutput.Items.Count} rows were read.";
            }
            catch (SqlException ex)
            {
                lblState.Text = "Database error: " + ex.Message;
            }
        }

        // Disconnected: the adapter copies the rows into memory and closes the connection again.
        private void btnDisconnected_Click(object? sender, EventArgs e)
        {
            lstOutput.Items.Clear();
            try
            {
                using SqlConnection connection = new SqlConnection(Db.ConnectionString);
                using SqlDataAdapter adapter = new SqlDataAdapter(
                    "SELECT RollNo, FullName FROM dbo.Student ORDER BY RollNo", connection);
                DataSet data = new DataSet();
                adapter.Fill(data, "Student");
                foreach (DataRow row in data.Tables["Student"]!.Rows)
                {
                    lstOutput.Items.Add($"{row["RollNo"]} {row["FullName"]}");
                }

                lblState.Text = $"DataSet: connection is {connection.State}; {lstOutput.Items.Count} rows are in memory.";
            }
            catch (SqlException ex)
            {
                lblState.Text = "Database error: " + ex.Message;
            }
        }
    }
}
