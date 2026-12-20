using System.Data;

namespace StudentManagement
{
    internal sealed class EnrollmentPage : UserControl
    {
        private readonly StudentRepository students = new StudentRepository();
        private readonly CourseRepository courses = new CourseRepository();
        private readonly EnrollmentRepository enrolments = new EnrollmentRepository();
        private readonly Action<string> report;
        private readonly DataGridView dgvEnrolments = Ui.Grid("dgvEnrolments");
        private readonly ComboBox cboStudent = new ComboBox { Name = "cboStudent", Width = 220, DropDownStyle = ComboBoxStyle.DropDownList };
        private readonly ComboBox cboCourse = new ComboBox { Name = "cboCourse", Width = 250, DropDownStyle = ComboBoxStyle.DropDownList };
        private readonly TextBox txtInternal = new TextBox { Name = "txtInternal" };
        private readonly TextBox txtExternal = new TextBox { Name = "txtExternal" };
        private readonly Label lblPreview = new Label { Name = "lblPreview", AutoSize = true, Text = "Total: -" };

        public EnrollmentPage(Action<string> report)
        {
            this.report = report;
            TableLayoutPanel marks = Ui.Fields("pnlMarks");
            Ui.Row(marks, "Internal/30", txtInternal);
            Ui.Row(marks, "External/70", txtExternal);
            Ui.Wide(marks, lblPreview);
            Ui.Wide(marks, Ui.Button("btnSaveMarks", "Save &marks", SaveMarks));
            FlowLayoutPanel top = Ui.Bar("pnlEnrol", cboStudent, cboCourse,
                Ui.Button("btnEnrol", "&Enrol", Enrol),
                Ui.Button("btnRemove", "&Remove", Remove));

            cboStudent.SelectedIndexChanged += (sender, e) => ShowEnrolments();
            dgvEnrolments.CurrentCellChanged += (sender, e) => ShowMarks();
            txtInternal.TextChanged += (sender, e) => Preview();
            txtExternal.TextChanged += (sender, e) => Preview();
            Controls.AddRange(new Control[] { dgvEnrolments, marks, top });
        }

        private int StudentId => (cboStudent.SelectedItem as Choice)?.Id ?? 0;

        public void Reload()
        {
            Ui.Try(report, () =>
            {
                int previous = StudentId;
                cboCourse.Items.Clear();
                cboCourse.Items.AddRange(courses.Choices().ToArray());

                cboStudent.Items.Clear();
                foreach (DataRow row in students.Search("", 0).Rows)
                {
                    cboStudent.Items.Add(new Choice((int)row["StudentId"], $"{row["RollNo"]} {row["FullName"]}"));
                }

                if (cboCourse.Items.Count > 0) { cboCourse.SelectedIndex = 0; }
                if (cboStudent.Items.Count > 0)
                {
                    int index = cboStudent.Items.Cast<Choice>().ToList().FindIndex(c => c.Id == previous);
                    cboStudent.SelectedIndex = Math.Max(index, 0);
                }
                else
                {
                    dgvEnrolments.DataSource = null;
                }
            });
        }

        private void ShowEnrolments()
        {
            if (StudentId == 0) { return; }
            Ui.Try(report, () =>
            {
                txtInternal.Clear();
                txtExternal.Clear();
                dgvEnrolments.DataSource = enrolments.Results(StudentId, 0);
                Ui.Hide(dgvEnrolments, "EnrollmentId");
                Ui.Hide(dgvEnrolments, "RollNo");
                Ui.Hide(dgvEnrolments, "FullName");
                Ui.Hide(dgvEnrolments, "CourseName");
                ShowMarks();
                report($"{dgvEnrolments.Rows.Count} enrolment(s).");
            });
        }

        private DataRowView? Selected => dgvEnrolments.CurrentRow?.DataBoundItem as DataRowView;

        private void ShowMarks()
        {
            if (Selected is DataRowView row)
            {
                txtInternal.Text = row["InternalMarks"] is decimal i ? i.ToString("0.##") : "";
                txtExternal.Text = row["ExternalMarks"] is decimal x ? x.ToString("0.##") : "";
            }
        }

        private void Preview()
        {
            lblPreview.Text = Rules.TryMarks(txtInternal.Text, Rules.MaxInternal, out decimal i)
                && Rules.TryMarks(txtExternal.Text, Rules.MaxExternal, out decimal x)
                    ? $"Total: {i + x:0.##} of 100 ({i + x:0.##}%), {Rules.Grade(i + x)}"
                    : "Total: -";
        }

        private void Enrol()
        {
            if (StudentId == 0 || cboCourse.SelectedItem is not Choice course)
            {
                report("Choose a student and a course.");
                return;
            }

            if (Ui.Try(report, () => enrolments.Enrol(StudentId, course.Id)))
            {
                ShowEnrolments();
                report("Enrolled.");
            }
        }

        private void Remove()
        {
            if (Selected is not DataRowView row)
            {
                report("Select an enrolment first.");
                return;
            }

            if (MessageBox.Show(this, $"Remove {row["CourseCode"]} and its marks?", "Confirm remove", MessageBoxButtons.YesNo,
                MessageBoxIcon.Warning, MessageBoxDefaultButton.Button2) != DialogResult.Yes)
            {
                report("Nothing was removed.");
                return;
            }

            if (Ui.Try(report, () => enrolments.Remove((int)row["EnrollmentId"])))
            {
                ShowEnrolments();
                report("Enrolment removed.");
            }
        }

        private void SaveMarks()
        {
            if (Selected is not DataRowView row)
            {
                report("Select an enrolment first.");
                return;
            }

            if (!Rules.TryMarks(txtInternal.Text, Rules.MaxInternal, out decimal internalMarks)
                || !Rules.TryMarks(txtExternal.Text, Rules.MaxExternal, out decimal externalMarks))
            {
                report("Internal marks are 0 to 30 and external marks are 0 to 70, with at most two decimals.");
                return;
            }

            if (Ui.Try(report, () => enrolments.SaveMarks((int)row["EnrollmentId"], internalMarks, externalMarks)))
            {
                ShowEnrolments();
                report("Marks saved.");
            }
        }
    }
}
