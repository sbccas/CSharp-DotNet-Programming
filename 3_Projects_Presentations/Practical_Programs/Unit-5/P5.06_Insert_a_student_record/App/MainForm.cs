using System;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace InsertRecord
{
    public class MainForm : Form
    {
        private readonly TextBox txtRoll = new TextBox { Name = "txtRoll", Location = new Point(90, 12), Width = 180 };
        private readonly TextBox txtName = new TextBox { Name = "txtName", Location = new Point(90, 44), Width = 180, MaxLength = 60 };
        private readonly TextBox txtCity = new TextBox { Name = "txtCity", Location = new Point(90, 76), Width = 180, MaxLength = 40 };
        private readonly NumericUpDown nudSemester = new NumericUpDown { Name = "nudSemester", Location = new Point(90, 108), Width = 60, Minimum = 1, Maximum = 6, Value = 1 };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(12, 176), Size = new Size(350, 40), Text = "Ready" };

        public MainForm()
        {
            Text = "Insert a student";
            ClientSize = new Size(374, 224);
            string[] captions = { "Roll no:", "Name:", "City:", "Semester:" };
            for (int i = 0; i < captions.Length; i++)
            {
                Controls.Add(new Label { Text = captions[i], AutoSize = true, Location = new Point(12, 15 + i * 32) });
            }

            Button btnInsert = new Button { Name = "btnInsert", Text = "&Insert", Location = new Point(90, 140) };
            btnInsert.Click += btnInsert_Click;
            Controls.AddRange(new Control[] { txtRoll, txtName, txtCity, nudSemester, btnInsert, lblStatus });
        }

        private void btnInsert_Click(object? sender, EventArgs e)
        {
            string name = txtName.Text.Trim();
            string city = txtCity.Text.Trim();
            if (!int.TryParse(txtRoll.Text, out int roll) || roll <= 0 || name.Length == 0)
            {
                lblStatus.Text = "Enter a positive roll number and a name.";
                return;
            }

            try
            {
                using SqlConnection connection = new SqlConnection(Db.ConnectionString);
                using SqlCommand command = new SqlCommand(
                    @"INSERT INTO dbo.Student (RollNo, FullName, City, Semester, DepartmentId)
                      VALUES (@RollNo, @FullName, @City, @Semester, 1)", connection);
                command.Parameters.Add("@RollNo", SqlDbType.Int).Value = roll;
                command.Parameters.Add("@FullName", SqlDbType.NVarChar, 60).Value = name;
                command.Parameters.Add("@City", SqlDbType.NVarChar, 40).Value = city.Length == 0 ? DBNull.Value : city;
                command.Parameters.Add("@Semester", SqlDbType.Int).Value = (int)nudSemester.Value;
                connection.Open();
                int rows = command.ExecuteNonQuery();
                lblStatus.Text = $"{rows} row inserted.";
                txtRoll.Clear();
                txtName.Clear();
                txtCity.Clear();
            }
            catch (SqlException ex) when (ex.Number == 2627)
            {
                lblStatus.Text = "That roll number is already used.";
            }
            catch (SqlException ex)
            {
                lblStatus.Text = "Database error " + ex.Number + ".";
            }
        }
    }
}
