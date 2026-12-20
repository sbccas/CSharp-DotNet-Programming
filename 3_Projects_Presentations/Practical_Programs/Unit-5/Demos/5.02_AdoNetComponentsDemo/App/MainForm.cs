using System;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace AdoNetComponentsDemo
{
    public class MainForm : Form
    {
        private readonly ListBox lstParts = new ListBox { Name = "lstParts", Location = new Point(12, 48), Size = new Size(436, 180) };

        public MainForm()
        {
            Text = "ADO.NET components demo";
            ClientSize = new Size(460, 240);
            Button btnShow = new Button { Name = "btnShow", Text = "&Use every part", Location = new Point(12, 12), Width = 140 };
            btnShow.Click += btnShow_Click;
            Controls.AddRange(new Control[] { btnShow, lstParts });
        }

        private void btnShow_Click(object? sender, EventArgs e)
        {
            lstParts.Items.Clear();
            try
            {
                // Data provider: Connection, Command, DataReader and DataAdapter.
                using SqlConnection connection = new SqlConnection(Db.ConnectionString);
                connection.Open();
                Add("Connection", connection.State.ToString());

                using SqlCommand command = new SqlCommand("SELECT COUNT(*) FROM dbo.Student", connection);
                Add("Command", $"{command.ExecuteScalar()} students counted");

                command.CommandText = "SELECT TOP (1) FullName FROM dbo.Student ORDER BY RollNo";
                using (SqlDataReader reader = command.ExecuteReader())
                {
                    Add("DataReader", reader.Read() ? reader.GetString(0) : "no rows");
                }

                using SqlDataAdapter adapter = new SqlDataAdapter("SELECT * FROM dbo.Department", connection);
                DataSet data = new DataSet("School");
                int rows = adapter.Fill(data, "Department");
                Add("DataAdapter", $"filled {rows} rows");

                // DataSet part: tables, columns and rows held in memory.
                DataTable table = data.Tables["Department"]!;
                Add("DataSet", $"{data.DataSetName}, {data.Tables.Count} table");
                Add("DataTable", $"{table.TableName} with {table.Columns.Count} columns");
                Add("DataRow", table.Rows[0]["DepartmentName"].ToString()!);
            }
            catch (SqlException ex)
            {
                Add("Error", ex.Message);
            }
        }

        private void Add(string part, string result) => lstParts.Items.Add(part + ": " + result);
    }
}
