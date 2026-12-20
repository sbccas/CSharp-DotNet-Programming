using System.Data;

namespace StudentManagement
{
    internal sealed class CoursesPage : UserControl
    {
        private readonly CourseRepository courses = new CourseRepository();
        private readonly Action<string> report;
        private readonly DataGridView dgvCourses = Ui.Grid("dgvCourses");
        private readonly TextBox txtCode = new TextBox { Name = "txtCode", MaxLength = 10, CharacterCasing = CharacterCasing.Upper };
        private readonly TextBox txtCourseName = new TextBox { Name = "txtCourseName", MaxLength = 80 };
        private readonly NumericUpDown nudCourseSemester = new NumericUpDown { Name = "nudCourseSemester", Minimum = 1, Maximum = 6 };
        private int editingId;

        public CoursesPage(Action<string> report)
        {
            this.report = report;
            TableLayoutPanel fields = Ui.Fields("pnlCourse");
            Ui.Row(fields, "Code", txtCode);
            Ui.Row(fields, "Name", txtCourseName);
            Ui.Row(fields, "Semester", nudCourseSemester);
            FlowLayoutPanel buttons = new FlowLayoutPanel { Name = "pnlCourseButtons", AutoSize = true };
            buttons.Controls.AddRange(new Control[]
            {
                Ui.Button("btnNewCourse", "&New", New),
                Ui.Button("btnSaveCourse", "&Save", Save),
                Ui.Button("btnDeleteCourse", "&Delete", Delete)
            });
            Ui.Wide(fields, buttons);
            dgvCourses.CurrentCellChanged += (sender, e) => ShowSelected();
            Controls.AddRange(new Control[] { dgvCourses, fields });
        }

        public void Reload()
        {
            Ui.Try(report, () =>
            {
                dgvCourses.DataSource = courses.All();
                Ui.Hide(dgvCourses, "CourseId");
                ShowSelected();
                report($"{dgvCourses.Rows.Count} course(s) listed.");
            });
        }

        private void New()
        {
            editingId = 0;
            txtCode.Clear();
            txtCourseName.Clear();
            nudCourseSemester.Value = 1;
            txtCode.Focus();
        }

        private void ShowSelected()
        {
            if (dgvCourses.CurrentRow?.DataBoundItem is DataRowView row)
            {
                editingId = (int)row["CourseId"];
                txtCode.Text = (string)row["CourseCode"];
                txtCourseName.Text = (string)row["CourseName"];
                nudCourseSemester.Value = (int)row["Semester"];
            }
        }

        private void Save()
        {
            if (txtCode.Text.Trim().Length == 0 || txtCourseName.Text.Trim().Length == 0)
            {
                report("Enter a course code and name.");
                return;
            }

            Course course = new Course(editingId, txtCode.Text.Trim(), txtCourseName.Text.Trim(), (int)nudCourseSemester.Value);
            if (Ui.Try(report, () => courses.Save(course)))
            {
                Reload();
                report("Course saved.");
            }
        }

        private void Delete()
        {
            if (editingId == 0)
            {
                report("Select a course first.");
                return;
            }

            if (MessageBox.Show(this, $"Delete course {txtCode.Text}?", "Confirm delete", MessageBoxButtons.YesNo,
                MessageBoxIcon.Warning, MessageBoxDefaultButton.Button2) != DialogResult.Yes)
            {
                report("Nothing was deleted.");
                return;
            }

            if (Ui.Try(report, () => courses.Delete(editingId)))
            {
                Reload();
                report("Course deleted.");
            }
        }
    }
}
