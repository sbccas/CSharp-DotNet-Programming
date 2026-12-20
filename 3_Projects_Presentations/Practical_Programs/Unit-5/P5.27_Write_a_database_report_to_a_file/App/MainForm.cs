using System;
using System.Data;
using System.Drawing;
using System.Globalization;
using System.IO;
using System.Text;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace DatabaseReport
{
    public class MainForm : Form
    {
        private readonly TextBox txtReport = new TextBox { Name = "txtReport", Multiline = true, ReadOnly = true, ScrollBars = ScrollBars.Vertical, Location = new Point(12, 46), Size = new Size(400, 170), Font = new Font("Consolas", 9F) };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(12, 224), Size = new Size(400, 24) };

        public MainForm()
        {
            Text = "Database report";
            ClientSize = new Size(424, 256);
            Button btnBuild = new Button { Name = "btnBuild", Text = "&Build", Location = new Point(12, 12) };
            Button btnSave = new Button { Name = "btnSave", Text = "&Save...", Location = new Point(100, 12) };
            btnBuild.Click += (sender, e) => Build();
            btnSave.Click += btnSave_Click;
            Controls.AddRange(new Control[] { btnBuild, btnSave, txtReport, lblStatus });
        }

        private void Build()
        {
            try
            {
                using SqlDataAdapter adapter = new SqlDataAdapter(
                    @"SELECT d.DepartmentName, s.RollNo, s.FullName, s.Marks
                      FROM dbo.Student AS s JOIN dbo.Department AS d ON d.DepartmentId = s.DepartmentId
                      ORDER BY d.DepartmentName, s.RollNo", Db.ConnectionString);
                DataTable table = new DataTable();
                adapter.Fill(table);
                StringBuilder report = new StringBuilder("STUDENT MARKS BY DEPARTMENT\r\n");
                string current = "";
                foreach (DataRow row in table.Rows)
                {
                    if (current != (string)row["DepartmentName"])
                    {
                        current = (string)row["DepartmentName"];
                        report.Append("\r\n").Append(current).Append("\r\n");
                    }

                    string marks = row["Marks"] is decimal value ? value.ToString("0.00", CultureInfo.InvariantCulture) : "absent";
                    report.Append($"  {row["RollNo"]}  {row["FullName"],-14} {marks,7}\r\n");
                }

                report.Append($"\r\nStudents listed: {table.Rows.Count}\r\n");
                txtReport.Text = report.ToString();
                lblStatus.Text = "Report built.";
            }
            catch (SqlException ex)
            {
                lblStatus.Text = "Database error " + ex.Number + ".";
            }
        }

        private void btnSave_Click(object? sender, EventArgs e)
        {
            using SaveFileDialog dialog = new SaveFileDialog { Filter = "Text files (*.txt)|*.txt", DefaultExt = "txt" };
            if (dialog.ShowDialog(this) == DialogResult.OK) { SaveTo(dialog.FileName); }
        }

        internal bool SaveTo(string path)
        {
            if (txtReport.TextLength == 0)
            {
                lblStatus.Text = "Build the report first.";
                return false;
            }

            try
            {
                File.WriteAllText(path, txtReport.Text);
                lblStatus.Text = "Report saved.";
                return true;
            }
            catch (Exception ex) when (ex is IOException || ex is UnauthorizedAccessException)
            {
                lblStatus.Text = "The file could not be written.";
                return false;
            }
        }
    }
}
