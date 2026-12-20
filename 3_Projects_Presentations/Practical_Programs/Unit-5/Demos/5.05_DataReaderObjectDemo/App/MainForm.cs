using System;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace DataReaderObjectDemo
{
    public class MainForm : Form
    {
        private readonly ListView lvwStudents = new ListView { Name = "lvwStudents", View = View.Details, FullRowSelect = true, Location = new Point(12, 48), Size = new Size(436, 160) };
        private readonly Label lblSummary = new Label { Name = "lblSummary", Location = new Point(12, 216), Size = new Size(436, 40), Text = "No data read yet." };

        public MainForm()
        {
            Text = "DataReader demo";
            ClientSize = new Size(460, 264);
            Button btnRead = new Button { Name = "btnRead", Text = "&Read students", Location = new Point(12, 12), Width = 130 };
            btnRead.Click += btnRead_Click;
            lvwStudents.Columns.Add("Roll no", 70);
            lvwStudents.Columns.Add("Name", 140);
            lvwStudents.Columns.Add("City", 110);
            lvwStudents.Columns.Add("Marks", 80);
            Controls.AddRange(new Control[] { btnRead, lvwStudents, lblSummary });
        }

        private void btnRead_Click(object? sender, EventArgs e)
        {
            lvwStudents.Items.Clear();
            try
            {
                using SqlConnection connection = new SqlConnection(Db.ConnectionString);
                using SqlCommand command = new SqlCommand(
                    "SELECT RollNo, FullName, City, Marks FROM dbo.Student ORDER BY RollNo", connection);
                connection.Open();
                using SqlDataReader reader = command.ExecuteReader();

                // Look up each column position once, by name.
                int roll = reader.GetOrdinal("RollNo");
                int name = reader.GetOrdinal("FullName");
                int city = reader.GetOrdinal("City");
                int marks = reader.GetOrdinal("Marks");
                int missing = 0;

                while (reader.Read())     // forward only: one row at a time
                {
                    if (reader.IsDBNull(city) || reader.IsDBNull(marks)) { missing++; }
                    ListViewItem item = new ListViewItem(reader.GetInt32(roll).ToString());
                    item.SubItems.Add(reader.GetString(name));
                    item.SubItems.Add(reader.IsDBNull(city) ? "(not given)" : reader.GetString(city));
                    item.SubItems.Add(reader.IsDBNull(marks) ? "Absent" : reader.GetDecimal(marks).ToString("0.00"));
                    lvwStudents.Items.Add(item);
                }

                lblSummary.Text = $"{lvwStudents.Items.Count} rows read, {missing} with a missing value (NULL).";
            }
            catch (SqlException ex)
            {
                lblSummary.Text = "Database error: " + ex.Message;
            }
        }
    }
}
