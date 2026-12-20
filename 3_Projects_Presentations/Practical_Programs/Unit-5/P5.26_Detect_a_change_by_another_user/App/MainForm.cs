using System;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace ConcurrencyCheck
{
    public class MainForm : Form
    {
        private readonly DataGridView dgvStudents = new DataGridView { Name = "dgvStudents", Location = new Point(12, 46), Size = new Size(420, 140), AllowUserToAddRows = false };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(12, 194), Size = new Size(420, 48) };
        private readonly SqlDataAdapter adapter;
        private DataTable students = new DataTable();

        public MainForm()
        {
            Text = "Disconnected updates";
            ClientSize = new Size(444, 250);
            adapter = new SqlDataAdapter("SELECT StudentId, FullName, City FROM dbo.Student ORDER BY StudentId", Db.ConnectionString);
            _ = new SqlCommandBuilder(adapter);
            Button btnLoad = new Button { Name = "btnLoad", Text = "&Load", Location = new Point(12, 12) };
            Button btnSave = new Button { Name = "btnSave", Text = "&Save", Location = new Point(100, 12) };
            btnLoad.Click += (sender, e) => LoadRows();
            btnSave.Click += btnSave_Click;
            Controls.AddRange(new Control[] { btnLoad, btnSave, dgvStudents, lblStatus });
        }

        private void LoadRows()
        {
            try
            {
                students = new DataTable();
                adapter.Fill(students);
                dgvStudents.DataSource = students;
                lblStatus.Text = "Loaded a private copy.";
            }
            catch (SqlException ex)
            {
                lblStatus.Text = "Database error " + ex.Number + ".";
            }
        }

        private void btnSave_Click(object? sender, EventArgs e)
        {
            dgvStudents.EndEdit();
            if (students.Columns.Count == 0) { return; }
            BindingContext![students].EndCurrentEdit();
            try
            {
                lblStatus.Text = $"Saved {adapter.Update(students)} row(s).";
            }
            catch (DBConcurrencyException)
            {
                LoadRows();
                lblStatus.Text = "Someone else changed that row. The new data is shown; make your change again.";
            }
            catch (SqlException ex)
            {
                lblStatus.Text = "Database error " + ex.Number + ".";
            }
        }
    }
}
