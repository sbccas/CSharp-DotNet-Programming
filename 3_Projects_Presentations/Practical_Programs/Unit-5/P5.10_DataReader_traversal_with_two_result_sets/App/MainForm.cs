using System;
using System.Data;
using System.Drawing;
using System.Text;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace ReaderTraversal
{
    public class MainForm : Form
    {
        private readonly TextBox txtReport = new TextBox { Name = "txtReport", Multiline = true, ReadOnly = true, ScrollBars = ScrollBars.Vertical, Location = new Point(12, 46), Size = new Size(400, 180) };

        public MainForm()
        {
            Text = "DataReader traversal";
            ClientSize = new Size(424, 238);
            Button btnRead = new Button { Name = "btnRead", Text = "&Read", Location = new Point(12, 12) };
            btnRead.Click += btnRead_Click;
            Controls.AddRange(new Control[] { btnRead, txtReport });
        }

        private void btnRead_Click(object? sender, EventArgs e)
        {
            StringBuilder report = new StringBuilder();
            try
            {
                using SqlConnection connection = new SqlConnection(Db.ConnectionString);
                using SqlCommand command = new SqlCommand(
                    @"SELECT DepartmentId, DepartmentName FROM dbo.Department ORDER BY DepartmentId;
                      SELECT AccountId, Holder FROM dbo.Account ORDER BY AccountId;", connection);
                connection.Open();
                using SqlDataReader reader = command.ExecuteReader();
                int result = 1;
                do
                {
                    report.AppendLine($"Result {result}: {reader.FieldCount} columns ({reader.GetName(0)}, {reader.GetName(1)})");
                    while (reader.Read())
                    {
                        report.AppendLine($"  {reader.GetValue(0)} - {reader.GetValue(1)}");
                    }

                    result++;
                }
                while (reader.NextResult());

                txtReport.Text = report.ToString();
            }
            catch (SqlException ex)
            {
                txtReport.Text = "Database error " + ex.Number + ".";
            }
        }
    }
}
