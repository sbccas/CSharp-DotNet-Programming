using System;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace DataSetReport
{
    public class MainForm : Form
    {
        private readonly TreeView tvwSchool = new TreeView { Name = "tvwSchool", Location = new Point(12, 46), Size = new Size(360, 200) };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(12, 254), Size = new Size(360, 24), Text = "Press Build." };

        public MainForm()
        {
            Text = "Departments and students";
            ClientSize = new Size(384, 286);
            Button btnBuild = new Button { Name = "btnBuild", Text = "&Build", Location = new Point(12, 12) };
            btnBuild.Click += btnBuild_Click;
            Controls.AddRange(new Control[] { btnBuild, tvwSchool, lblStatus });
        }

        private void btnBuild_Click(object? sender, EventArgs e)
        {
            try
            {
                DataSet data = new DataSet("School");
                using (SqlConnection connection = new SqlConnection(Db.ConnectionString))
                {
                    new SqlDataAdapter("SELECT DepartmentId, DepartmentName FROM dbo.Department ORDER BY DepartmentId", connection).Fill(data, "Department");
                    new SqlDataAdapter("SELECT RollNo, FullName, DepartmentId FROM dbo.Student ORDER BY RollNo", connection).Fill(data, "Student");
                }

                // The connection is closed; everything below uses memory only.
                DataRelation members = data.Relations.Add("Members",
                    data.Tables["Department"]!.Columns["DepartmentId"]!, data.Tables["Student"]!.Columns["DepartmentId"]!);
                tvwSchool.Nodes.Clear();
                foreach (DataRow department in data.Tables["Department"]!.Rows)
                {
                    TreeNode node = tvwSchool.Nodes.Add((string)department["DepartmentName"]);
                    foreach (DataRow student in department.GetChildRows(members))
                    {
                        node.Nodes.Add($"{student["RollNo"]} {student["FullName"]}");
                    }
                }

                tvwSchool.ExpandAll();
                lblStatus.Text = $"{tvwSchool.Nodes.Count} departments, {data.Tables["Student"]!.Rows.Count} students.";
            }
            catch (SqlException ex)
            {
                lblStatus.Text = "Database error " + ex.Number + ".";
            }
        }
    }
}
