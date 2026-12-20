using System;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace RuntimeDataBindingDemo
{
    public class MainForm : Form
    {
        private readonly ComboBox cboDepartment = new ComboBox { Name = "cboDepartment", Location = new Point(12, 12), Width = 220, DropDownStyle = ComboBoxStyle.DropDownList };
        private readonly DataGridView dgvStudents = new DataGridView { Name = "dgvStudents", Location = new Point(12, 48), Size = new Size(436, 130), ReadOnly = true, AllowUserToAddRows = false };
        private readonly TextBox txtName = new TextBox { Name = "txtName", Location = new Point(12, 188), Width = 220, ReadOnly = true };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(12, 220), Size = new Size(436, 24) };

        private readonly BindingSource departments = new BindingSource();
        private readonly BindingSource students = new BindingSource();

        public MainForm()
        {
            Text = "Run-time data binding demo";
            ClientSize = new Size(460, 252);
            Controls.AddRange(new Control[] { cboDepartment, dgvStudents, txtName, lblStatus });
            Load += MainForm_Load;
        }

        private void MainForm_Load(object? sender, EventArgs e)
        {
            try
            {
                using SqlConnection connection = new SqlConnection(Db.ConnectionString);
                DataSet data = new DataSet();
                new SqlDataAdapter("SELECT DepartmentId, DepartmentName FROM dbo.Department ORDER BY DepartmentId", connection).Fill(data, "Department");
                new SqlDataAdapter("SELECT RollNo, FullName, DepartmentId FROM dbo.Student ORDER BY RollNo", connection).Fill(data, "Student");
                data.Relations.Add("Members", data.Tables["Department"]!.Columns["DepartmentId"]!, data.Tables["Student"]!.Columns["DepartmentId"]!);

                // Everything below is decided while the program runs.
                departments.DataSource = data;
                departments.DataMember = "Department";
                students.DataSource = departments;       // master-detail: follow the current department
                students.DataMember = "Members";

                cboDepartment.DisplayMember = "DepartmentName";
                cboDepartment.ValueMember = "DepartmentId";
                cboDepartment.DataSource = departments;
                dgvStudents.DataSource = students;
                txtName.DataBindings.Add("Text", students, "FullName");
                departments.PositionChanged += (s, a) => ShowStatus();
                ShowStatus();
            }
            catch (SqlException ex)
            {
                lblStatus.Text = "Database error: " + ex.Message;
            }
        }

        private void ShowStatus() => lblStatus.Text = $"Department id {cboDepartment.SelectedValue}: {students.Count} student(s)";
    }
}
