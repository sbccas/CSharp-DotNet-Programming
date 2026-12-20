using System;
using System.Drawing;
using System.Globalization;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace ExecuteScalarFigures
{
    public class MainForm : Form
    {
        private readonly ListBox lstFigures = new ListBox { Name = "lstFigures", Location = new Point(12, 48), Size = new Size(350, 100) };

        public MainForm()
        {
            Text = "ExecuteScalar figures";
            ClientSize = new Size(374, 160);
            Button btnShow = new Button { Name = "btnShow", Text = "&Show figures", Location = new Point(12, 12), Width = 110 };
            btnShow.Click += btnShow_Click;
            Controls.AddRange(new Control[] { btnShow, lstFigures });
        }

        private void btnShow_Click(object? sender, EventArgs e)
        {
            lstFigures.Items.Clear();
            try
            {
                using SqlConnection connection = new SqlConnection(Db.ConnectionString);
                connection.Open();
                Add(connection, "Students", "SELECT COUNT(*) FROM dbo.Student");
                Add(connection, "Highest marks", "SELECT MAX(Marks) FROM dbo.Student");
                Add(connection, "Average marks", "SELECT CAST(AVG(Marks) AS DECIMAL(5,2)) FROM dbo.Student");
                Add(connection, "Highest in semester 6, department 1", "SELECT MAX(Marks) FROM dbo.Student WHERE Semester = 6 AND DepartmentId = 1");
            }
            catch (SqlException ex)
            {
                lstFigures.Items.Add("Database error " + ex.Number);
            }
        }

        // The SQL texts above are fixed; they contain nothing typed by a user.
        private void Add(SqlConnection connection, string caption, string sql)
        {
            using SqlCommand command = new SqlCommand(sql, connection);
            object? value = command.ExecuteScalar();
            string text = value is null || value is DBNull ? "none" : Convert.ToString(value, CultureInfo.InvariantCulture)!;
            lstFigures.Items.Add($"{caption}: {text}");
        }
    }
}
