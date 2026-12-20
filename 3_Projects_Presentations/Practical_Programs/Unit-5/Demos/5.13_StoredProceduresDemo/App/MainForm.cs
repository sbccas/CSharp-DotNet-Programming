using System;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace StoredProceduresDemo
{
    public class MainForm : Form
    {
        private readonly TextBox txtCity = new TextBox { Name = "txtCity", Location = new Point(12, 12), Width = 120, Text = "Surat" };
        private readonly NumericUpDown nudDepartment = new NumericUpDown { Name = "nudDepartment", Location = new Point(12, 46), Width = 120, Minimum = 1, Maximum = 9, Value = 1 };
        private readonly DataGridView dgvResult = new DataGridView { Name = "dgvResult", Location = new Point(12, 82), Size = new Size(456, 130), ReadOnly = true, AllowUserToAddRows = false };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(12, 222), Size = new Size(456, 36), Text = "Ready" };

        public MainForm()
        {
            Text = "Stored procedures demo";
            ClientSize = new Size(480, 266);
            Button btnByCity = new Button { Name = "btnByCity", Text = "By &city", Location = new Point(144, 11), Width = 100 };
            Button btnCount = new Button { Name = "btnCount", Text = "C&ount", Location = new Point(144, 45), Width = 100 };
            btnByCity.Click += btnByCity_Click;
            btnCount.Click += btnCount_Click;
            Controls.AddRange(new Control[] { txtCity, nudDepartment, btnByCity, btnCount, dgvResult, lblStatus });
        }

        // A procedure that returns rows.
        private void btnByCity_Click(object? sender, EventArgs e)
        {
            try
            {
                using SqlConnection connection = new SqlConnection(Db.ConnectionString);
                using SqlCommand command = new SqlCommand("dbo.usp_StudentsByCity", connection)
                {
                    CommandType = CommandType.StoredProcedure
                };
                command.Parameters.Add("@City", SqlDbType.NVarChar, 40).Value = txtCity.Text.Trim();
                using SqlDataAdapter adapter = new SqlDataAdapter(command);
                DataTable table = new DataTable();
                adapter.Fill(table);
                dgvResult.DataSource = table;
                lblStatus.Text = $"{table.Rows.Count} row(s) returned.";
            }
            catch (SqlException ex)
            {
                lblStatus.Text = "Database error: " + ex.Message;
            }
        }

        // A procedure with an OUTPUT parameter and a return value.
        private void btnCount_Click(object? sender, EventArgs e)
        {
            try
            {
                using SqlConnection connection = new SqlConnection(Db.ConnectionString);
                using SqlCommand command = new SqlCommand("dbo.usp_DepartmentCount", connection)
                {
                    CommandType = CommandType.StoredProcedure
                };
                command.Parameters.Add("@DepartmentId", SqlDbType.Int).Value = (int)nudDepartment.Value;
                SqlParameter total = command.Parameters.Add("@Total", SqlDbType.Int);
                total.Direction = ParameterDirection.Output;
                SqlParameter status = command.Parameters.Add("@ReturnValue", SqlDbType.Int);
                status.Direction = ParameterDirection.ReturnValue;

                connection.Open();
                command.ExecuteNonQuery();
                lblStatus.Text = (int)status.Value! == 0
                    ? $"Department {nudDepartment.Value} has {total.Value} student(s)."
                    : $"There is no department {nudDepartment.Value}.";
            }
            catch (SqlException ex)
            {
                lblStatus.Text = "Database error: " + ex.Message;
            }
        }
    }
}
