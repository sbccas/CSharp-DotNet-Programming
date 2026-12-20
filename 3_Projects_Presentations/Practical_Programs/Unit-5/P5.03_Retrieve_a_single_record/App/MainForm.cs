using System;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace SingleRecord
{
    public class MainForm : Form
    {
        private readonly TextBox txtRoll = new TextBox { Name = "txtRoll", Location = new Point(80, 12), Width = 90 };
        private readonly Label lblRecord = new Label { Name = "lblRecord", Location = new Point(12, 50), Size = new Size(350, 90), Text = "Enter a roll number." };

        public MainForm()
        {
            Text = "Retrieve a single record";
            ClientSize = new Size(374, 150);
            Label lblRoll = new Label { Name = "lblRoll", Text = "Roll no:", AutoSize = true, Location = new Point(12, 15) };
            Button btnShow = new Button { Name = "btnShow", Text = "&Show", Location = new Point(182, 11) };
            btnShow.Click += btnShow_Click;
            AcceptButton = btnShow;
            Controls.AddRange(new Control[] { lblRoll, txtRoll, btnShow, lblRecord });
        }

        private void btnShow_Click(object? sender, EventArgs e)
        {
            if (!int.TryParse(txtRoll.Text, out int roll) || roll <= 0)
            {
                lblRecord.Text = "The roll number must be a whole number above zero.";
                return;
            }

            try
            {
                using SqlConnection connection = new SqlConnection(Db.ConnectionString);
                using SqlCommand command = new SqlCommand(
                    "SELECT FullName, City, Semester FROM dbo.Student WHERE RollNo = @RollNo", connection);
                command.Parameters.Add("@RollNo", SqlDbType.Int).Value = roll;
                connection.Open();
                using SqlDataReader reader = command.ExecuteReader(CommandBehavior.SingleRow);
                if (!reader.Read())
                {
                    lblRecord.Text = $"No student has roll number {roll}.";
                    return;
                }

                string city = reader.IsDBNull(1) ? "not given" : reader.GetString(1);
                lblRecord.Text = $"Name: {reader.GetString(0)}\nCity: {city}\nSemester: {reader.GetInt32(2)}";
            }
            catch (SqlException ex)
            {
                lblRecord.Text = "Database error " + ex.Number + ".";
            }
        }
    }
}
