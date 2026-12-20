using System;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace ProcedureInsert
{
    public class MainForm : Form
    {
        private readonly TextBox txtRoll = new TextBox { Name = "txtRoll", Location = new Point(80, 12), Width = 180 };
        private readonly TextBox txtName = new TextBox { Name = "txtName", Location = new Point(80, 44), Width = 180, MaxLength = 60 };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(12, 114), Size = new Size(300, 40) };

        public MainForm()
        {
            Text = "Stored procedure insert";
            ClientSize = new Size(324, 160);
            Controls.Add(new Label { Text = "Roll no:", AutoSize = true, Location = new Point(12, 15) });
            Controls.Add(new Label { Text = "Name:", AutoSize = true, Location = new Point(12, 47) });
            Button btnAdd = new Button { Name = "btnAdd", Text = "&Add", Location = new Point(80, 78) };
            btnAdd.Click += btnAdd_Click;
            Controls.AddRange(new Control[] { txtRoll, txtName, btnAdd, lblStatus });
        }

        private void btnAdd_Click(object? sender, EventArgs e)
        {
            if (!int.TryParse(txtRoll.Text, out int roll) || txtName.Text.Trim().Length == 0)
            {
                lblStatus.Text = "Enter a roll number and a name.";
                return;
            }

            try
            {
                using SqlConnection connection = new SqlConnection(Db.ConnectionString);
                using SqlCommand command = new SqlCommand("dbo.usp_AddStudent", connection) { CommandType = CommandType.StoredProcedure };
                command.Parameters.Add("@RollNo", SqlDbType.Int).Value = roll;
                command.Parameters.Add("@FullName", SqlDbType.NVarChar, 60).Value = txtName.Text.Trim();
                command.Parameters.Add("@City", SqlDbType.NVarChar, 40).Value = DBNull.Value;
                command.Parameters.Add("@Semester", SqlDbType.Int).Value = 1;
                command.Parameters.Add("@Marks", SqlDbType.Decimal).Value = DBNull.Value;
                command.Parameters.Add("@DepartmentId", SqlDbType.Int).Value = 1;
                SqlParameter newId = command.Parameters.Add("@NewId", SqlDbType.Int);
                newId.Direction = ParameterDirection.Output;
                connection.Open();
                command.ExecuteNonQuery();
                lblStatus.Text = $"Added with student id {newId.Value}.";
            }
            catch (SqlException ex)
            {
                lblStatus.Text = ex.Number == 2627 ? "That roll number is already used." : "Database error " + ex.Number + ".";
            }
        }
    }
}
