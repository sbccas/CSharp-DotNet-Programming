using System;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace AdapterEditing
{
    public class MainForm : Form
    {
        private readonly DataGridView dgvDepartments = new DataGridView { Name = "dgvDepartments", Location = new Point(12, 46), Size = new Size(400, 140), AutoSizeColumnsMode = DataGridViewAutoSizeColumnsMode.Fill };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(12, 194), Size = new Size(400, 40) };
        private readonly SqlDataAdapter adapter;
        private readonly DataTable departments = new DataTable();

        public MainForm()
        {
            Text = "Departments";
            ClientSize = new Size(424, 244);
            adapter = new SqlDataAdapter("SELECT DepartmentId, DepartmentName FROM dbo.Department ORDER BY DepartmentId", Db.ConnectionString);
            _ = new SqlCommandBuilder(adapter);
            Button btnSave = new Button { Name = "btnSave", Text = "&Save", Location = new Point(12, 12) };
            btnSave.Click += btnSave_Click;
            Controls.AddRange(new Control[] { btnSave, dgvDepartments, lblStatus });
            Load += (sender, e) => Reload("Loaded.");
        }

        private void Reload(string message)
        {
            try
            {
                departments.Clear();
                adapter.Fill(departments);
                dgvDepartments.DataSource = departments;
                lblStatus.Text = $"{message} {departments.Rows.Count} department(s).";
            }
            catch (SqlException ex)
            {
                lblStatus.Text = "Database error " + ex.Number + ".";
            }
        }

        private void btnSave_Click(object? sender, EventArgs e)
        {
            dgvDepartments.EndEdit();
            BindingContext![departments].EndCurrentEdit();
            try
            {
                int rows = adapter.Update(departments);
                Reload($"Saved {rows} row(s).");
            }
            catch (SqlException ex) when (ex.Number == 547)
            {
                departments.RejectChanges();
                lblStatus.Text = "A department that still has students cannot be deleted.";
            }
            catch (SqlException ex)
            {
                departments.RejectChanges();
                lblStatus.Text = "Not saved, database error " + ex.Number + ".";
            }
        }
    }
}
