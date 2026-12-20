using System;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace UpdateRecord
{
    public class MainForm : Form
    {
        private readonly TextBox txtRoll = new TextBox { Name = "txtRoll", Location = new Point(80, 12), Width = 90 };
        private readonly TextBox txtMarks = new TextBox { Name = "txtMarks", Location = new Point(80, 44), Width = 90 };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(12, 116), Size = new Size(300, 40), Text = "Leave marks empty for absent." };

        public MainForm()
        {
            Text = "Update marks";
            ClientSize = new Size(324, 160);
            Controls.Add(new Label { Text = "Roll no:", AutoSize = true, Location = new Point(12, 15) });
            Controls.Add(new Label { Text = "Marks:", AutoSize = true, Location = new Point(12, 47) });
            Button btnUpdate = new Button { Name = "btnUpdate", Text = "&Update", Location = new Point(80, 78) };
            btnUpdate.Click += btnUpdate_Click;
            Controls.AddRange(new Control[] { txtRoll, txtMarks, btnUpdate, lblStatus });
        }

        private void btnUpdate_Click(object? sender, EventArgs e)
        {
            if (!int.TryParse(txtRoll.Text, out int roll))
            {
                lblStatus.Text = "Enter a roll number.";
                return;
            }

            decimal? marks = null;
            if (txtMarks.Text.Trim().Length > 0)
            {
                if (!decimal.TryParse(txtMarks.Text, out decimal value) || value < 0 || value > 100)
                {
                    lblStatus.Text = "Marks must be from 0 to 100.";
                    return;
                }

                marks = value;
            }

            try
            {
                using SqlConnection connection = new SqlConnection(Db.ConnectionString);
                using SqlCommand command = new SqlCommand("UPDATE dbo.Student SET Marks = @Marks WHERE RollNo = @RollNo", connection);
                SqlParameter parameter = command.Parameters.Add("@Marks", SqlDbType.Decimal);
                parameter.Precision = 5;
                parameter.Scale = 2;
                parameter.Value = (object?)marks ?? DBNull.Value;
                command.Parameters.Add("@RollNo", SqlDbType.Int).Value = roll;
                connection.Open();
                lblStatus.Text = command.ExecuteNonQuery() == 1 ? "Marks updated." : "No student has that roll number.";
            }
            catch (SqlException ex)
            {
                lblStatus.Text = "Database error " + ex.Number + ".";
            }
        }
    }
}
