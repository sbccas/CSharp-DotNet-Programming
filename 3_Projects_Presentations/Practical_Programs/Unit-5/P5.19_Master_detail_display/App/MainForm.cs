using System;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace MasterDetail
{
    public class MainForm : Form
    {
        private readonly DataGridView dgvDepartments = new DataGridView { Name = "dgvDepartments", Location = new Point(12, 12), Size = new Size(440, 100), ReadOnly = true, AllowUserToAddRows = false, AutoSizeColumnsMode = DataGridViewAutoSizeColumnsMode.Fill, SelectionMode = DataGridViewSelectionMode.FullRowSelect };
        private readonly DataGridView dgvStudents = new DataGridView { Name = "dgvStudents", Location = new Point(12, 122), Size = new Size(440, 100), ReadOnly = true, AllowUserToAddRows = false, AutoSizeColumnsMode = DataGridViewAutoSizeColumnsMode.Fill };
        private readonly BindingSource master = new BindingSource();
        private readonly BindingSource detail = new BindingSource();

        public MainForm()
        {
            Text = "Master and detail";
            ClientSize = new Size(464, 236);
            Controls.AddRange(new Control[] { dgvDepartments, dgvStudents });
            Load += MainForm_Load;
        }

        private void MainForm_Load(object? sender, EventArgs e)
        {
            try
            {
                DataSet data = new DataSet();
                using (SqlConnection connection = new SqlConnection(Db.ConnectionString))
                {
                    new SqlDataAdapter("SELECT DepartmentId, DepartmentName FROM dbo.Department ORDER BY DepartmentId", connection).Fill(data, "Department");
                    new SqlDataAdapter("SELECT RollNo, FullName, Semester, DepartmentId FROM dbo.Student ORDER BY RollNo", connection).Fill(data, "Student");
                }

                data.Relations.Add("Members", data.Tables["Department"]!.Columns["DepartmentId"]!, data.Tables["Student"]!.Columns["DepartmentId"]!);
                master.DataSource = data;
                master.DataMember = "Department";
                detail.DataSource = master;
                detail.DataMember = "Members";
                dgvDepartments.DataSource = master;
                dgvStudents.DataSource = detail;
                dgvStudents.Columns["DepartmentId"]!.Visible = false;
            }
            catch (SqlException ex)
            {
                MessageBox.Show(this, "Database error " + ex.Number, Text);
            }
        }
    }
}
