using System;
using System.Collections.Generic;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace ValidatedEntry
{
    public class MainForm : Form
    {
        private readonly TextBox txtRoll = new TextBox { Name = "txtRoll", Location = new Point(90, 12), Width = 200 };
        private readonly TextBox txtName = new TextBox { Name = "txtName", Location = new Point(90, 44), Width = 200, MaxLength = 60 };
        private readonly TextBox txtMarks = new TextBox { Name = "txtMarks", Location = new Point(90, 76), Width = 200 };
        private readonly ErrorProvider errors = new ErrorProvider();
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(12, 146), Size = new Size(320, 50) };

        public MainForm()
        {
            Text = "Validated entry";
            ClientSize = new Size(344, 204);
            errors.ContainerControl = this;
            string[] captions = { "Roll no:", "Name:", "Marks:" };
            for (int i = 0; i < captions.Length; i++)
            {
                Controls.Add(new Label { Text = captions[i], AutoSize = true, Location = new Point(12, 15 + i * 32) });
            }

            Button btnSave = new Button { Name = "btnSave", Text = "&Save", Location = new Point(90, 110) };
            btnSave.Click += btnSave_Click;
            Controls.AddRange(new Control[] { txtRoll, txtName, txtMarks, btnSave, lblStatus });
        }

        private bool Validate(out int roll, out decimal marks)
        {
            errors.Clear();
            List<string> problems = new List<string>();
            void Fail(Control control, string message)
            {
                errors.SetError(control, message);
                problems.Add(message);
            }

            if (!int.TryParse(txtRoll.Text, out roll) || roll <= 0) { Fail(txtRoll, "Roll number must be above zero."); }
            if (txtName.Text.Trim().Length == 0) { Fail(txtName, "Name is required."); }
            if (!decimal.TryParse(txtMarks.Text, out marks) || marks < 0 || marks > 100) { Fail(txtMarks, "Marks must be 0 to 100."); }
            lblStatus.Text = string.Join(" ", problems);
            return problems.Count == 0;
        }

        private void btnSave_Click(object? sender, EventArgs e)
        {
            if (!Validate(out int roll, out decimal marks)) { return; }
            try
            {
                using SqlConnection connection = new SqlConnection(Db.ConnectionString);
                using SqlCommand command = new SqlCommand(
                    "INSERT INTO dbo.Student (RollNo, FullName, Semester, Marks, DepartmentId) VALUES (@Roll, @Name, 1, @Marks, 2)", connection);
                command.Parameters.Add("@Roll", SqlDbType.Int).Value = roll;
                command.Parameters.Add("@Name", SqlDbType.NVarChar, 60).Value = txtName.Text.Trim();
                command.Parameters.Add("@Marks", SqlDbType.Decimal).Value = Math.Round(marks, 2);
                connection.Open();
                command.ExecuteNonQuery();
                lblStatus.Text = "Saved.";
            }
            catch (SqlException ex) when (ex.Number == 2627)
            {
                errors.SetError(txtRoll, "Already used.");
                lblStatus.Text = "That roll number is already used.";
            }
            catch (SqlException ex)
            {
                lblStatus.Text = "Database error " + ex.Number + ".";
            }
        }
    }
}
