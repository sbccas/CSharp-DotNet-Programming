using System;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace DatabaseCalculations
{
    public class MainForm : Form
    {
        private readonly ListView lvwSummary = new ListView { Name = "lvwSummary", View = View.Details, Location = new Point(12, 46), Size = new Size(440, 120) };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(12, 174), Size = new Size(440, 24), Text = "Press Calculate." };

        public MainForm()
        {
            Text = "Department summary";
            ClientSize = new Size(464, 208);
            lvwSummary.Columns.Add("Department", 160);
            lvwSummary.Columns.Add("Students", 70);
            lvwSummary.Columns.Add("With marks", 90);
            lvwSummary.Columns.Add("Average", 80);
            Button btnCalculate = new Button { Name = "btnCalculate", Text = "&Calculate", Location = new Point(12, 12) };
            btnCalculate.Click += btnCalculate_Click;
            Controls.AddRange(new Control[] { btnCalculate, lvwSummary, lblStatus });
        }

        private void btnCalculate_Click(object? sender, EventArgs e)
        {
            lvwSummary.Items.Clear();
            try
            {
                using SqlConnection connection = new SqlConnection(Db.ConnectionString);
                using SqlCommand command = new SqlCommand(
                    @"SELECT d.DepartmentName, COUNT(s.StudentId), COUNT(s.Marks), AVG(s.Marks)
                      FROM dbo.Department AS d
                      LEFT JOIN dbo.Student AS s ON s.DepartmentId = d.DepartmentId
                      GROUP BY d.DepartmentName
                      ORDER BY d.DepartmentName", connection);
                connection.Open();
                using SqlDataReader reader = command.ExecuteReader();
                while (reader.Read())
                {
                    string average = reader.IsDBNull(3) ? "-" : reader.GetDecimal(3).ToString("0.00");
                    lvwSummary.Items.Add(new ListViewItem(new[]
                    {
                        reader.GetString(0), reader.GetInt32(1).ToString(), reader.GetInt32(2).ToString(), average
                    }));
                }

                lblStatus.Text = "Averages ignore students without marks.";
            }
            catch (SqlException ex)
            {
                lblStatus.Text = "Database error " + ex.Number + ".";
            }
        }
    }
}
