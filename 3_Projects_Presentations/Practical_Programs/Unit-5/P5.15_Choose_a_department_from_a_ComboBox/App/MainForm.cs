using System;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace ComboBinding
{
    public class MainForm : Form
    {
        private readonly ComboBox cboDepartment = new ComboBox { Name = "cboDepartment", Location = new Point(12, 12), Width = 220, DropDownStyle = ComboBoxStyle.DropDownList };
        private readonly ListBox lstStudents = new ListBox { Name = "lstStudents", Location = new Point(12, 46), Size = new Size(300, 100), DisplayMember = "FullName" };

        public MainForm()
        {
            Text = "ComboBox binding";
            ClientSize = new Size(324, 158);
            Controls.AddRange(new Control[] { cboDepartment, lstStudents });
            Load += MainForm_Load;
        }

        private static DataTable Query(string sql, int? departmentId = null)
        {
            using SqlDataAdapter adapter = new SqlDataAdapter(sql, Db.ConnectionString);
            if (departmentId.HasValue)
            {
                adapter.SelectCommand!.Parameters.Add("@DepartmentId", SqlDbType.Int).Value = departmentId.Value;
            }

            DataTable table = new DataTable();
            adapter.Fill(table);
            return table;
        }

        private void MainForm_Load(object? sender, EventArgs e)
        {
            try
            {
                cboDepartment.DisplayMember = "DepartmentName";
                cboDepartment.ValueMember = "DepartmentId";
                cboDepartment.DataSource = Query("SELECT DepartmentId, DepartmentName FROM dbo.Department ORDER BY DepartmentName");
                cboDepartment.SelectedIndexChanged += (s, a) => ShowStudents();
                ShowStudents();
            }
            catch (SqlException ex)
            {
                MessageBox.Show(this, "Database error " + ex.Number, Text);
            }
        }

        private void ShowStudents()
        {
            if (cboDepartment.SelectedValue is int id)
            {
                lstStudents.DataSource = Query("SELECT FullName FROM dbo.Student WHERE DepartmentId = @DepartmentId ORDER BY FullName", id);
            }
        }
    }
}
