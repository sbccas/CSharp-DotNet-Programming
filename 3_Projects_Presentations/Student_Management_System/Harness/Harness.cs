// Automated runtime check of the Student Management System. It is not part of the program.
// What the screen says is compared with what is read straight from the database.
using System.Data;
using Microsoft.Data.SqlClient;
using StudentManagement;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(
        new[] { "database/02-schema.sql", "database/03-procedures.sql", "database/04-seed.sql" },
        () => new MainForm(), args, Steps);

    private static string Status => Kit.Item("lblStatus").Text ?? "";
    private static TabControl Tabs => Kit.Find<TabControl>("tabMain");
    private static DataGridView Grid(string name) => Kit.Find<DataGridView>(name);

    private static void Show(string step) => Kit.Print(step, Status);

    private static void Count(string table) => Kit.Print("  rows in " + table, DbKit.Scalar("SELECT COUNT(*) FROM dbo." + table));

    private static void Pick(string grid, string column, string value)
    {
        DataGridViewRow row = Grid(grid).Rows.Cast<DataGridViewRow>().Single(r => Convert.ToString(r.Cells[column].Value) == value);
        Grid(grid).CurrentCell = row.Cells[column];
        Application.DoEvents();
    }

    private static void Choose(string combo, string startsWith)
    {
        ComboBox box = Kit.Find<ComboBox>(combo);
        box.SelectedIndex = box.Items.Cast<object>().ToList().FindIndex(i => i.ToString()!.StartsWith(startsWith, StringComparison.Ordinal));
        Application.DoEvents();
    }

    private static void Fill(string roll, string name, string city, string email, int semester, bool enrol)
    {
        Kit.Click("btnNew");
        Kit.Set("txtRollNo", roll);
        Kit.Set("txtFullName", name);
        Kit.Set("txtCity", city);
        Kit.Set("txtEmail", email);
        Kit.Find<NumericUpDown>("nudSemester").Value = semester;
        Kit.Find<CheckBox>("chkRegister").Checked = enrol;
        Kit.Click("btnSave");
    }

    private static void Steps()
    {
        Show("Start");
        Kit.ClickItem("tsbTest");
        Show("Test connection");
        Kit.ModalForm(() => Kit.ClickItem("mnuConnection"), dialog =>
        {
            ((Button)dialog.Controls["btnTest"]!).PerformClick();
            Kit.Print("Connection dialog", dialog.Controls["lblTest"]!.Text);
            dialog.Controls["txtDatabase"]!.Text = "CS403_NoSuchDatabase";
            ((Button)dialog.Controls["btnTest"]!).PerformClick();
            Kit.Print("Unknown database", dialog.Controls["lblTest"]!.Text);
            dialog.Close();
        });

        // Students: add, duplicate, invalid input, injection text, update, search, delete.
        Fill("201", "Tara Vyas", "Vapi", "tara@example.com", 4, false);
        Show("Add");
        Count("Students");
        Fill("101", "Repeat Roll", "", "", 1, false);
        Show("Duplicate roll");
        Fill("x", " ", "", "not-an-address", 1, false);
        Show("Invalid input");
        Fill("202", "O'Neil'); DROP TABLE dbo.Students;--", "", "", 2, false);
        Show("Text with quotes");
        Kit.Print("  stored", DbKit.Rows("SELECT FullName, City, Email FROM dbo.Students WHERE RollNo = 202"));
        Pick("dgvStudents", "RollNo", "201");
        Kit.Set("txtCity", "Valsad");
        Kit.Click("btnSave");
        Show("Update");
        Kit.Print("  stored", DbKit.Rows("SELECT RollNo, City FROM dbo.Students WHERE RollNo = 201"));
        Kit.Set("txtSearch", "sh");
        Kit.Click("btnSearch");
        Kit.Print("Search sh", string.Join(", ", Grid("dgvStudents").Rows.Cast<DataGridViewRow>().Select(r => r.Cells["FullName"].Value)));
        Kit.Set("txtSearch", "%");
        Kit.Click("btnSearch");
        Show("Search percent sign");
        Kit.Set("txtSearch", "");
        Kit.Find<ComboBox>("cboSemester").SelectedIndex = 2;
        Kit.Click("btnSearch");
        Show("Filter semester 2");
        Kit.Click("btnClear");
        Show("Clear");

        // One transaction: commit, then rollback.
        Fill("203", "Kiran Modi", "Surat", "", 4, true);
        Show("Register with courses");
        Count("Enrollments");
        Fill("204", "Mira Sen", "Surat", "", 6, true);
        Show("Register, no courses");
        Kit.Print("  roll 204 rows", DbKit.Scalar("SELECT COUNT(*) FROM dbo.Students WHERE RollNo = 204"));

        Pick("dgvStudents", "RollNo", "101");
        Kit.DialogInfo ask = Kit.Dialog(() => Kit.Click("btnDelete"), DialogResult.No);
        Kit.Print("Asked", ask.Message);
        Show("Answer No");
        Kit.Dialog(() => Kit.Click("btnDelete"), DialogResult.Yes);
        Show("Answer Yes");
        Count("Students");
        Count("Enrollments");
        Count("Marks");

        // Courses.
        Tabs.SelectedIndex = 1;
        Application.DoEvents();
        Show("Courses tab");
        Kit.Click("btnNewCourse");
        Kit.Set("txtCode", "it601");
        Kit.Set("txtCourseName", "Sample course: Project");
        Kit.Find<NumericUpDown>("nudCourseSemester").Value = 6;
        Kit.Click("btnSaveCourse");
        Show("Add course");
        Kit.Click("btnNewCourse");
        Kit.Set("txtCode", "IT401");
        Kit.Set("txtCourseName", "Again");
        Kit.Click("btnSaveCourse");
        Show("Duplicate code");
        Pick("dgvCourses", "CourseCode", "IT401");
        Kit.Dialog(() => Kit.Click("btnDeleteCourse"), DialogResult.Yes);
        Show("Delete used course");
        Pick("dgvCourses", "CourseCode", "IT601");
        Kit.Dialog(() => Kit.Click("btnDeleteCourse"), DialogResult.Yes);
        Show("Delete unused course");

        // Enrolment and marks.
        Tabs.SelectedIndex = 2;
        Application.DoEvents();
        Choose("cboStudent", "102");
        Show("Student 102");
        Choose("cboCourse", "IT402");
        Kit.Click("btnEnrol");
        Show("Enrol IT402");
        Kit.Click("btnEnrol");
        Show("Enrol again");
        Pick("dgvEnrolments", "CourseCode", "IT402");
        Kit.Set("txtInternal", "35");
        Kit.Set("txtExternal", "40");
        Kit.Click("btnSaveMarks");
        Show("Marks too high");
        Kit.Set("txtInternal", "24.5");
        Kit.Set("txtExternal", "52");
        Kit.Print("Preview", Kit.Text("lblPreview"));
        Kit.Click("btnSaveMarks");
        Show("Save marks");
        Kit.Print("  stored", DbKit.Rows("SELECT CourseCode, Total FROM dbo.vw_Results WHERE RollNo = 102 ORDER BY CourseCode"));
        Pick("dgvEnrolments", "CourseCode", "IT401");
        Kit.Dialog(() => Kit.Click("btnRemove"), DialogResult.Yes);
        Show("Remove IT401");
        Count("Marks");

        // Procedures and constraints refuse bad data even without the form.
        foreach (string sql in new[]
        {
            "EXEC dbo.usp_SaveMarks @EnrollmentId = 999999, @Internal = 1, @External = 1",
            "EXEC dbo.usp_DeleteStudent @StudentId = 999999",
            "INSERT INTO dbo.Enrollments (StudentId, CourseId) VALUES (999999, 1)"
        })
        {
            try
            {
                DbKit.Sql(sql);
                Kit.Print("Refused", "no");
            }
            catch (SqlException ex)
            {
                Kit.Print("Refused by the database with error", ex.Number);
            }
        }

        // Reports and export.
        Tabs.SelectedIndex = 3;
        Application.DoEvents();
        Kit.Print("Report", Kit.Text("lblSummary"));
        ReportsPage reports = Kit.Find<UserControl>("reportsPage") as ReportsPage ?? throw new InvalidOperationException();
        string file = Path.Combine(Kit.Temp, "results.csv");
        Kit.Print("Exported", reports.ExportTo(file));
        foreach (string line in File.ReadAllLines(file)) { Kit.Print("  " + line); }
        Kit.Dialog(() => Kit.ClickItem("mnuAbout"));
        Kit.ClickItem("mnuNewStudent");
        Kit.Print("Menu New student shows tab", Tabs.SelectedTab!.Text);

        // Pictures of every tab, from this run's data.
        string[] pictures = { "students", "courses", "enrolment", "reports" };
        for (int i = 0; i < pictures.Length; i++)
        {
            Tabs.SelectedIndex = i;
            Application.DoEvents();
            if (i == 0) { Pick("dgvStudents", "RollNo", "103"); }
            if (i == 2) { Choose("cboStudent", "102"); }
            Kit.Shot(pictures[i]);
        }

        Kit.ClickItem("mnuExit");
    }
}
