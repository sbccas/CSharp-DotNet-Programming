using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace DesignTimeDataBindingDemo
{
    /// <summary>The "object data source" that the Visual Studio designer binds to.</summary>
    public class Student
    {
        public int RollNo { get; set; }
        public string FullName { get; set; } = "";
        public string? City { get; set; }
    }

    public class MainForm : Form
    {
        private readonly BindingSource studentBindingSource = new BindingSource();
        private readonly DataGridView dgvStudents = new DataGridView { Name = "dgvStudents", Location = new Point(12, 12), Size = new Size(456, 130), AutoGenerateColumns = false, AllowUserToAddRows = false };
        private readonly TextBox txtName = new TextBox { Name = "txtName", Location = new Point(12, 152), Width = 200 };
        private readonly Label lblPosition = new Label { Name = "lblPosition", Location = new Point(12, 186), Size = new Size(200, 24) };

        public MainForm()
        {
            Text = "Design-time data binding demo";
            ClientSize = new Size(480, 220);
            InitializeBinding();
            Button btnPrevious = new Button { Name = "btnPrevious", Text = "&Previous", Location = new Point(228, 150) };
            Button btnNext = new Button { Name = "btnNext", Text = "&Next", Location = new Point(316, 150) };
            btnPrevious.Click += (sender, e) => studentBindingSource.MovePrevious();
            btnNext.Click += (sender, e) => studentBindingSource.MoveNext();
            Controls.AddRange(new Control[] { dgvStudents, txtName, btnPrevious, btnNext, lblPosition });
            Load += MainForm_Load;
        }

        // These are the settings the designer records in MainForm.Designer.cs when columns and bindings are chosen
        // in the Properties window. They are written by hand here so that nothing is hidden.
        private void InitializeBinding()
        {
            studentBindingSource.DataSource = typeof(Student);
            dgvStudents.Columns.Add(new DataGridViewTextBoxColumn { Name = "colRollNo", HeaderText = "Roll no", DataPropertyName = "RollNo" });
            dgvStudents.Columns.Add(new DataGridViewTextBoxColumn { Name = "colName", HeaderText = "Name", DataPropertyName = "FullName", Width = 160 });
            dgvStudents.Columns.Add(new DataGridViewTextBoxColumn { Name = "colCity", HeaderText = "City", DataPropertyName = "City" });
            dgvStudents.DataSource = studentBindingSource;
            txtName.DataBindings.Add("Text", studentBindingSource, "FullName", true, DataSourceUpdateMode.OnValidation);
            studentBindingSource.PositionChanged += (sender, e) => ShowPosition();
        }

        // Only the data is supplied at run time.
        private void MainForm_Load(object? sender, EventArgs e)
        {
            try
            {
                List<Student> students = new List<Student>();
                using SqlConnection connection = new SqlConnection(Db.ConnectionString);
                using SqlCommand command = new SqlCommand("SELECT RollNo, FullName, City FROM dbo.Student ORDER BY RollNo", connection);
                connection.Open();
                using SqlDataReader reader = command.ExecuteReader();
                while (reader.Read())
                {
                    students.Add(new Student
                    {
                        RollNo = reader.GetInt32(0),
                        FullName = reader.GetString(1),
                        City = reader.IsDBNull(2) ? null : reader.GetString(2)
                    });
                }

                studentBindingSource.DataSource = new BindingList<Student>(students);
                ShowPosition();
            }
            catch (SqlException ex)
            {
                lblPosition.Text = "Database error: " + ex.Message;
            }
        }

        private void ShowPosition() => lblPosition.Text = $"Record {studentBindingSource.Position + 1} of {studentBindingSource.Count}";
    }
}
