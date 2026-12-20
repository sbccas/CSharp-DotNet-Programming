using System;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace BatchInsert
{
    public class MainForm : Form
    {
        private readonly TextBox txtLines = new TextBox { Name = "txtLines", Multiline = true, AcceptsReturn = true, Location = new Point(12, 30), Size = new Size(300, 90) };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(12, 162), Size = new Size(300, 48) };

        public MainForm()
        {
            Text = "Batch insert";
            ClientSize = new Size(324, 218);
            Controls.Add(new Label { Text = "One student on each line: roll,name", AutoSize = true, Location = new Point(12, 8) });
            Button btnImport = new Button { Name = "btnImport", Text = "&Import all", Location = new Point(12, 128), Width = 100 };
            btnImport.Click += btnImport_Click;
            Controls.AddRange(new Control[] { txtLines, btnImport, lblStatus });
        }

        private void btnImport_Click(object? sender, EventArgs e)
        {
            string[] lines = txtLines.Lines;
            try
            {
                using SqlConnection connection = new SqlConnection(Db.ConnectionString);
                connection.Open();
                using SqlTransaction transaction = connection.BeginTransaction();
                using SqlCommand command = new SqlCommand(
                    "INSERT INTO dbo.Student (RollNo, FullName, Semester, DepartmentId) VALUES (@Roll, @Name, 1, 1)", connection, transaction);
                SqlParameter roll = command.Parameters.Add("@Roll", SqlDbType.Int);
                SqlParameter name = command.Parameters.Add("@Name", SqlDbType.NVarChar, 60);

                int added = 0;
                for (int i = 0; i < lines.Length; i++)
                {
                    if (lines[i].Trim().Length == 0) { continue; }
                    string[] parts = lines[i].Split(',');
                    if (parts.Length != 2 || !int.TryParse(parts[0], out int number) || parts[1].Trim().Length == 0)
                    {
                        lblStatus.Text = $"Line {i + 1} is not roll,name. Nothing was added.";
                        return;   // disposing an uncommitted transaction rolls it back
                    }

                    roll.Value = number;
                    name.Value = parts[1].Trim();
                    command.ExecuteNonQuery();
                    added++;
                }

                transaction.Commit();
                lblStatus.Text = $"{added} student(s) added.";
            }
            catch (SqlException ex)
            {
                lblStatus.Text = ex.Number == 2627 ? "A roll number is repeated. Nothing was added." : "Database error " + ex.Number + ".";
            }
        }
    }
}
