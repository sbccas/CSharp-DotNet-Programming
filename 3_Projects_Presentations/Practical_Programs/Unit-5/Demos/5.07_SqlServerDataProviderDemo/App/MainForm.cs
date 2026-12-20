using System;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace SqlServerDataProviderDemo
{
    public class MainForm : Form
    {
        private readonly TextBox txtRoll = new TextBox { Name = "txtRoll", Location = new Point(72, 12), Width = 80, Text = "101" };
        private readonly ListBox lstInfo = new ListBox { Name = "lstInfo", Location = new Point(12, 48), Size = new Size(436, 148) };

        public MainForm()
        {
            Text = "SQL Server data provider demo";
            ClientSize = new Size(460, 210);
            Label lblRoll = new Label { Name = "lblRoll", Text = "Roll no:", Location = new Point(12, 15), AutoSize = true };
            Button btnTypes = new Button { Name = "btnTypes", Text = "&Provider types", Location = new Point(164, 11), Width = 120 };
            Button btnDuplicate = new Button { Name = "btnDuplicate", Text = "&Insert this roll", Location = new Point(292, 11), Width = 120 };
            btnTypes.Click += btnTypes_Click;
            btnDuplicate.Click += btnDuplicate_Click;
            Controls.AddRange(new Control[] { lblRoll, txtRoll, btnTypes, btnDuplicate, lstInfo });
        }

        private void btnTypes_Click(object? sender, EventArgs e)
        {
            lstInfo.Items.Clear();
            foreach (Type type in new[] { typeof(SqlConnection), typeof(SqlCommand), typeof(SqlDataReader), typeof(SqlDataAdapter) })
            {
                lstInfo.Items.Add($"{type.Name} ({type.Namespace})");
            }
        }

        private void btnDuplicate_Click(object? sender, EventArgs e)
        {
            if (!int.TryParse(txtRoll.Text, out int roll) || roll <= 0)
            {
                lstInfo.Items.Add("Enter a roll number above zero.");
                return;
            }

            try
            {
                using SqlConnection connection = new SqlConnection(Db.ConnectionString);
                using SqlCommand command = new SqlCommand(
                    "INSERT INTO dbo.Student (RollNo, FullName, Semester, DepartmentId) VALUES (@RollNo, @Name, 1, 1)",
                    connection);
                command.Parameters.Add("@RollNo", SqlDbType.Int).Value = roll;
                command.Parameters.Add("@Name", SqlDbType.NVarChar, 60).Value = "New student";
                connection.Open();
                command.ExecuteNonQuery();
                lstInfo.Items.Add($"Inserted roll {roll}.");
            }
            catch (SqlException ex) when (ex.Number == 2627 || ex.Number == 2601)
            {
                // SQL Server's own error numbers for a repeated unique value.
                lstInfo.Items.Add($"Roll {roll} already exists (SQL Server error {ex.Number}).");
            }
            catch (SqlException ex)
            {
                lstInfo.Items.Add($"SQL Server error {ex.Number}: {ex.Message}");
            }
        }
    }
}
