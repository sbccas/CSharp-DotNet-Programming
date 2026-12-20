using System;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace MultipleRecords
{
    public class MainForm : Form
    {
        private readonly NumericUpDown nudSemester = new NumericUpDown { Name = "nudSemester", Location = new Point(90, 12), Width = 60, Minimum = 1, Maximum = 6, Value = 4 };
        private readonly ListBox lstStudents = new ListBox { Name = "lstStudents", Location = new Point(12, 48), Size = new Size(350, 100) };
        private readonly Label lblCount = new Label { Name = "lblCount", Location = new Point(12, 158), Size = new Size(350, 24) };

        public MainForm()
        {
            Text = "Retrieve multiple records";
            ClientSize = new Size(374, 190);
            Label lblSemester = new Label { Name = "lblSemester", Text = "Semester:", AutoSize = true, Location = new Point(12, 15) };
            Button btnList = new Button { Name = "btnList", Text = "&List", Location = new Point(164, 11) };
            btnList.Click += btnList_Click;
            Controls.AddRange(new Control[] { lblSemester, nudSemester, btnList, lstStudents, lblCount });
        }

        private void btnList_Click(object? sender, EventArgs e)
        {
            lstStudents.Items.Clear();
            try
            {
                using SqlConnection connection = new SqlConnection(Db.ConnectionString);
                using SqlCommand command = new SqlCommand(
                    "SELECT RollNo, FullName FROM dbo.Student WHERE Semester = @Semester ORDER BY RollNo", connection);
                command.Parameters.Add("@Semester", SqlDbType.Int).Value = (int)nudSemester.Value;
                connection.Open();
                using SqlDataReader reader = command.ExecuteReader();
                while (reader.Read())
                {
                    lstStudents.Items.Add($"{reader.GetInt32(0)}  {reader.GetString(1)}");
                }

                lblCount.Text = lstStudents.Items.Count == 0 ? "No students in this semester." : $"{lstStudents.Items.Count} student(s).";
            }
            catch (SqlException ex)
            {
                lblCount.Text = "Database error " + ex.Number + ".";
            }
        }
    }
}
