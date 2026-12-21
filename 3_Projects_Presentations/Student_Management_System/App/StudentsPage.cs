using System.Data;

namespace StudentManagement
{
    internal sealed class StudentsPage : UserControl
    {
        private readonly StudentRepository students = new StudentRepository();
        private readonly Action<string> report;
        private readonly DataGridView dgvStudents = Ui.Grid("dgvStudents");
        private readonly TextBox txtSearch = new TextBox { Name = "txtSearch", Width = 180, PlaceholderText = "Name or roll number" };
        private readonly ComboBox cboSemester = new ComboBox { Name = "cboSemester", Width = 110, DropDownStyle = ComboBoxStyle.DropDownList };
        private readonly TextBox txtRollNo = new TextBox { Name = "txtRollNo" };
        private readonly TextBox txtFullName = new TextBox { Name = "txtFullName", MaxLength = 60 };
        private readonly TextBox txtCity = new TextBox { Name = "txtCity", MaxLength = 40 };
        private readonly TextBox txtEmail = new TextBox { Name = "txtEmail", MaxLength = 80 };
        private readonly NumericUpDown nudSemester = new NumericUpDown { Name = "nudSemester", Minimum = 1, Maximum = 6 };
        private readonly DateTimePicker dtpAdmission = new DateTimePicker { Name = "dtpAdmission", Format = DateTimePickerFormat.Short };
        private readonly CheckBox chkRegister = new CheckBox { Name = "chkRegister", AutoSize = true, Text = "Enrol in this semester's courses" };
        private readonly ErrorProvider errors = new ErrorProvider();
        private int editingId;

        public StudentsPage(Action<string> report)
        {
            this.report = report;
            errors.ContainerControl = this;
            cboSemester.Items.Add("All semesters");
            for (int i = 1; i <= 6; i++)
            {
                cboSemester.Items.Add($"Semester {i}");
            }

            cboSemester.SelectedIndex = 0;

            TableLayoutPanel fields = Ui.Fields("pnlStudent");
            Ui.Row(fields, "Roll no", txtRollNo);
            Ui.Row(fields, "Name", txtFullName);
            Ui.Row(fields, "City", txtCity);
            Ui.Row(fields, "Email", txtEmail);
            Ui.Row(fields, "Semester", nudSemester);
            Ui.Row(fields, "Admitted", dtpAdmission);
            Ui.Wide(fields, chkRegister);
            FlowLayoutPanel buttons = new FlowLayoutPanel { Name = "pnlStudentButtons", AutoSize = true };
            buttons.Controls.AddRange(new Control[]
            {
                Ui.Button("btnNew", "&New", New),
                Ui.Button("btnSave", "&Save", Save),
                Ui.Button("btnDelete", "&Delete", Delete)
            });
            Ui.Wide(fields, buttons);

            FlowLayoutPanel search = Ui.Bar("pnlSearch", txtSearch, cboSemester,
                Ui.Button("btnSearch", "Sear&ch", Reload),
                Ui.Button("btnClear", "C&lear", () =>
                {
                    txtSearch.Clear();
                    cboSemester.SelectedIndex = 0;
                    Reload();
                }));

            dgvStudents.CurrentCellChanged += (sender, e) => ShowSelected();
            // Docking order: the filling control is added first, so the edges are laid out before it.
            Controls.AddRange(new Control[] { dgvStudents, fields, search });
        }

        public void Reload()
        {
            Ui.Try(report, () =>
            {
                DataTable table = students.Search(txtSearch.Text, cboSemester.SelectedIndex);
                dgvStudents.DataSource = table;
                Ui.Hide(dgvStudents, "StudentId");
                Ui.Hide(dgvStudents, "Email");
                Ui.Hide(dgvStudents, "AdmissionDate");
                report($"{table.Rows.Count} student(s) listed.");
                if (table.Rows.Count == 0)
                {
                    New();
                }
                else
                {
                    ShowSelected();
                }
            });
        }

        public void New()
        {
            editingId = 0;
            errors.Clear();
            txtRollNo.Clear();
            txtFullName.Clear();
            txtCity.Clear();
            txtEmail.Clear();
            nudSemester.Value = 1;
            dtpAdmission.Value = DateTime.Today;
            chkRegister.Checked = false;
            chkRegister.Enabled = true;
            txtRollNo.Focus();
        }

        private void ShowSelected()
        {
            if (dgvStudents.CurrentRow?.DataBoundItem is not DataRowView row)
            {
                return;
            }

            errors.Clear();
            editingId = (int)row["StudentId"];
            txtRollNo.Text = Convert.ToString(row["RollNo"]);
            txtFullName.Text = (string)row["FullName"];
            txtCity.Text = Convert.ToString(row["City"]);
            txtEmail.Text = Convert.ToString(row["Email"]);
            nudSemester.Value = (int)row["Semester"];
            dtpAdmission.Value = (DateTime)row["AdmissionDate"];
            chkRegister.Checked = false;
            chkRegister.Enabled = false;   // automatic enrolment is offered only for a new student
        }

        private Student? ReadInput()
        {
            errors.Clear();
            List<string> problems = new List<string>();
            void Fail(Control control, string message)
            {
                errors.SetError(control, message);
                problems.Add(message);
            }

            if (!int.TryParse(txtRollNo.Text, out int roll) || roll <= 0) { Fail(txtRollNo, "Roll number must be above zero."); }
            if (txtFullName.Text.Trim().Length == 0) { Fail(txtFullName, "Name is required."); }
            if (!Rules.IsEmail(txtEmail.Text.Trim())) { Fail(txtEmail, "Email address is not valid."); }
            if (dtpAdmission.Value.Date > DateTime.Today) { Fail(dtpAdmission, "Admission date cannot be in the future."); }
            if (problems.Count > 0)
            {
                report(string.Join(" ", problems));
                return null;
            }

            static string? Optional(TextBox box) => box.Text.Trim().Length == 0 ? null : box.Text.Trim();
            return new Student(editingId, roll, txtFullName.Text.Trim(), Optional(txtCity), Optional(txtEmail),
                (int)nudSemester.Value, dtpAdmission.Value);
        }

        private void Save()
        {
            Student? student = ReadInput();
            if (student is null)
            {
                return;
            }

            string done = "";
            bool saved = Ui.Try(report, () =>
            {
                if (student.StudentId != 0)
                {
                    done = students.Update(student) ? "Student updated." : "The student no longer exists.";
                }
                else if (chkRegister.Checked)
                {
                    done = $"Student added and enrolled in {students.Register(student)} course(s).";
                }
                else
                {
                    students.Insert(student);
                    done = "Student added.";
                }
            });
            if (saved)
            {
                Reload();
                SelectRoll(student.RollNo);
                report(done);
            }
        }

        private void Delete()
        {
            if (editingId == 0)
            {
                report("Select a student first.");
                return;
            }

            DialogResult answer = MessageBox.Show(this,
                $"Delete {txtFullName.Text} with all enrolments and marks?", "Confirm delete",
                MessageBoxButtons.YesNo, MessageBoxIcon.Warning, MessageBoxDefaultButton.Button2);
            if (answer != DialogResult.Yes)
            {
                report("Nothing was deleted.");
                return;
            }

            if (Ui.Try(report, () => students.Delete(editingId)))
            {
                Reload();
                report("Student deleted.");
            }
        }

        private void SelectRoll(int rollNo)
        {
            foreach (DataGridViewRow row in dgvStudents.Rows)
            {
                if (row.Cells["RollNo"].Value is int current && current == rollNo)
                {
                    dgvStudents.CurrentCell = row.Cells["RollNo"];
                }
            }
        }
    }
}
