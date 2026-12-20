using System;
using System.Data;
using System.Drawing;
using System.Text;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace FilteredView
{
    public class MainForm : Form
    {
        private readonly TextBox txtName = new TextBox { Name = "txtName", Location = new Point(12, 12), Width = 140 };
        private readonly NumericUpDown nudMinimum = new NumericUpDown { Name = "nudMinimum", Location = new Point(164, 12), Width = 60, Maximum = 100 };
        private readonly DataGridView dgvStudents = new DataGridView { Name = "dgvStudents", Location = new Point(12, 46), Size = new Size(400, 140), ReadOnly = true, AllowUserToAddRows = false, AutoSizeColumnsMode = DataGridViewAutoSizeColumnsMode.Fill };
        private readonly Label lblCount = new Label { Name = "lblCount", Location = new Point(12, 194), Size = new Size(400, 24) };
        private DataTable students = new DataTable();

        public MainForm()
        {
            Text = "Filtered search";
            ClientSize = new Size(424, 224);
            Controls.AddRange(new Control[] { txtName, nudMinimum, dgvStudents, lblCount });
            txtName.TextChanged += (sender, e) => ApplyFilter();
            nudMinimum.ValueChanged += (sender, e) => ApplyFilter();
            Load += MainForm_Load;
        }

        private void MainForm_Load(object? sender, EventArgs e)
        {
            try
            {
                using SqlDataAdapter adapter = new SqlDataAdapter(
                    "SELECT RollNo, FullName, Marks FROM dbo.Student ORDER BY RollNo", Db.ConnectionString);
                students = new DataTable();
                adapter.Fill(students);
                dgvStudents.DataSource = students.DefaultView;
                ApplyFilter();
            }
            catch (SqlException ex)
            {
                lblCount.Text = "Database error " + ex.Number + ".";
            }
        }

        // RowFilter has its own syntax: quotes are doubled, and * % [ ] are put in brackets.
        private static string Escape(string text)
        {
            StringBuilder result = new StringBuilder();
            foreach (char c in text)
            {
                result.Append(c == '\'' ? "''" : "*%[]".IndexOf(c) >= 0 ? $"[{c}]" : c.ToString());
            }

            return result.ToString();
        }

        private void ApplyFilter()
        {
            string filter = $"FullName LIKE '%{Escape(txtName.Text)}%'";
            if (nudMinimum.Value > 0)
            {
                filter += $" AND Marks >= {(int)nudMinimum.Value}";
            }

            students.DefaultView.RowFilter = filter;
            lblCount.Text = $"{students.DefaultView.Count} of {students.Rows.Count} shown.";
        }
    }
}
