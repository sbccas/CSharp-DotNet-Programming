using System;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace DataSetObjectDemo
{
    public class MainForm : Form
    {
        private readonly ListBox lstOutput = new ListBox { Name = "lstOutput", Location = new Point(12, 48), Size = new Size(436, 180) };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(12, 236), Size = new Size(436, 24), Text = "Press Load." };
        private DataSet school = new DataSet();

        public MainForm()
        {
            Text = "DataSet demo";
            ClientSize = new Size(460, 268);
            Button btnLoad = new Button { Name = "btnLoad", Text = "&Load", Location = new Point(12, 12) };
            Button btnChange = new Button { Name = "btnChange", Text = "&Change in memory", Location = new Point(100, 12), Width = 140 };
            Button btnUndo = new Button { Name = "btnUndo", Text = "&Undo", Location = new Point(248, 12) };
            btnLoad.Click += btnLoad_Click;
            btnChange.Click += btnChange_Click;
            btnUndo.Click += btnUndo_Click;
            Controls.AddRange(new Control[] { btnLoad, btnChange, btnUndo, lstOutput, lblStatus });
        }

        private void btnLoad_Click(object? sender, EventArgs e)
        {
            try
            {
                using SqlConnection connection = new SqlConnection(Db.ConnectionString);
                school = new DataSet("School");
                new SqlDataAdapter("SELECT DepartmentId, DepartmentName FROM dbo.Department", connection).Fill(school, "Department");
                new SqlDataAdapter("SELECT RollNo, FullName, Marks, DepartmentId FROM dbo.Student", connection).Fill(school, "Student");

                // A relation joins two tables inside the DataSet.
                school.Relations.Add("DepartmentStudents",
                    school.Tables["Department"]!.Columns["DepartmentId"]!,
                    school.Tables["Student"]!.Columns["DepartmentId"]!);

                Show("Loaded");
            }
            catch (SqlException ex)
            {
                lblStatus.Text = "Database error: " + ex.Message;
            }
        }

        private void btnChange_Click(object? sender, EventArgs e)
        {
            if (!school.Tables.Contains("Student")) { return; }
            school.Tables["Student"]!.Rows[0]["Marks"] = 99m;
            Show("Changed only in memory");
        }

        private void btnUndo_Click(object? sender, EventArgs e)
        {
            if (!school.Tables.Contains("Student")) { return; }
            school.RejectChanges();
            Show("Changes undone");
        }

        private void Show(string action)
        {
            lstOutput.Items.Clear();
            foreach (DataRow department in school.Tables["Department"]!.Rows)
            {
                DataRow[] students = department.GetChildRows("DepartmentStudents");
                lstOutput.Items.Add($"{department["DepartmentName"]}: {students.Length} student(s)");
            }

            DataRow first = school.Tables["Student"]!.Rows[0];
            lstOutput.Items.Add($"First student: {first["FullName"]}, marks {first["Marks"]:0.00}, {first.RowState}");
            lblStatus.Text = $"{action}. HasChanges: {school.HasChanges()}";
        }
    }
}
