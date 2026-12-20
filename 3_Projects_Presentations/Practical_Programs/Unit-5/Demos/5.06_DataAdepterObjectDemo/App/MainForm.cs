using System;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace DataAdepterObjectDemo
{
    public class MainForm : Form
    {
        private readonly DataGridView dgvStudents = new DataGridView { Name = "dgvStudents", Location = new Point(12, 48), Size = new Size(456, 180), AllowUserToAddRows = false };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(12, 236), Size = new Size(456, 32), Text = "Press Load." };
        private readonly SqlDataAdapter adapter;
        private readonly DataTable students = new DataTable("Student");

        public MainForm()
        {
            Text = "DataAdapter demo";
            ClientSize = new Size(480, 276);
            Button btnLoad = new Button { Name = "btnLoad", Text = "&Load", Location = new Point(12, 12) };
            Button btnSave = new Button { Name = "btnSave", Text = "&Save changes", Location = new Point(100, 12), Width = 120 };

            adapter = new SqlDataAdapter(
                "SELECT StudentId, RollNo, FullName, City, Semester, Marks, DepartmentId FROM dbo.Student ORDER BY RollNo",
                Db.ConnectionString);
            // The builder writes the INSERT, UPDATE and DELETE commands, with parameters, from the SELECT command.
            _ = new SqlCommandBuilder(adapter);

            btnLoad.Click += btnLoad_Click;
            btnSave.Click += btnSave_Click;
            dgvStudents.DataSource = students;
            Controls.AddRange(new Control[] { btnLoad, btnSave, dgvStudents, lblStatus });
        }

        private void btnLoad_Click(object? sender, EventArgs e)
        {
            try
            {
                students.Clear();
                adapter.Fill(students);      // opens the connection, reads, closes it
                dgvStudents.Columns["StudentId"]!.ReadOnly = true;
                lblStatus.Text = $"Loaded {students.Rows.Count} rows into memory.";
            }
            catch (SqlException ex)
            {
                lblStatus.Text = "Load failed: " + ex.Message;
            }
        }

        private void btnSave_Click(object? sender, EventArgs e)
        {
            dgvStudents.EndEdit();
            BindingContext![students].EndCurrentEdit();
            DataTable? changes = students.GetChanges();
            if (changes == null)
            {
                lblStatus.Text = "There is nothing to save.";
                return;
            }

            try
            {
                int saved = adapter.Update(students);   // sends one command for each changed row
                lblStatus.Text = $"Saved {saved} row(s) to the database.";
            }
            catch (Exception ex) when (ex is SqlException || ex is DBConcurrencyException)
            {
                lblStatus.Text = "Save failed: " + ex.Message;
            }
        }
    }
}
