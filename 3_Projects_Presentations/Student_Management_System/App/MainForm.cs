namespace StudentManagement
{
    public class MainForm : Form
    {
        private readonly ToolStripStatusLabel lblStatus = new ToolStripStatusLabel { Name = "lblStatus", Spring = true, TextAlign = ContentAlignment.MiddleLeft };
        private readonly TabControl tabMain = new TabControl { Name = "tabMain", Dock = DockStyle.Fill };
        private readonly StudentsPage studentsPage;
        private readonly CoursesPage coursesPage;
        private readonly EnrollmentPage enrolmentPage;
        private readonly ReportsPage reportsPage;

        public MainForm()
        {
            Text = "Student Management System (learning project)";
            ClientSize = new Size(900, 520);
            MinimumSize = new Size(760, 440);
            StartPosition = FormStartPosition.CenterScreen;

            studentsPage = new StudentsPage(Report) { Name = "studentsPage", Dock = DockStyle.Fill };
            coursesPage = new CoursesPage(Report) { Name = "coursesPage", Dock = DockStyle.Fill };
            enrolmentPage = new EnrollmentPage(Report) { Name = "enrolmentPage", Dock = DockStyle.Fill };
            reportsPage = new ReportsPage(Report) { Name = "reportsPage", Dock = DockStyle.Fill };
            AddTab("tabStudents", "Students", studentsPage);
            AddTab("tabCourses", "Courses", coursesPage);
            AddTab("tabEnrolment", "Enrolment and marks", enrolmentPage);
            AddTab("tabReports", "Reports", reportsPage);

            MenuStrip menu = new MenuStrip { Name = "menuMain" };
            ToolStripMenuItem file = new ToolStripMenuItem("&File") { Name = "mnuFile" };
            file.DropDownItems.Add(Item("mnuConnection", "&Connection...", ShowConnection));
            ToolStripMenuItem refresh = Item("mnuRefresh", "&Refresh", Reload);
            refresh.ShortcutKeys = Keys.F5;
            file.DropDownItems.Add(refresh);
            file.DropDownItems.Add(new ToolStripSeparator());
            file.DropDownItems.Add(Item("mnuExit", "E&xit", Close));
            ToolStripMenuItem records = new ToolStripMenuItem("&Records") { Name = "mnuRecords" };
            records.DropDownItems.Add(Item("mnuNewStudent", "&New student", () =>
            {
                tabMain.SelectedIndex = 0;
                studentsPage.New();
            }));
            ToolStripMenuItem help = new ToolStripMenuItem("&Help") { Name = "mnuHelp" };
            help.DropDownItems.Add(Item("mnuAbout", "&About", () => MessageBox.Show(this,
                "A learning project for the C#.NET course. It uses fictional records and is not for real student data.",
                "About", MessageBoxButtons.OK, MessageBoxIcon.Information)));
            menu.Items.AddRange(new ToolStripItem[] { file, records, help });

            ToolStrip tools = new ToolStrip { Name = "toolMain", GripStyle = ToolStripGripStyle.Hidden };
            tools.Items.Add(new ToolStripButton("Refresh", null, (s, e) => Reload()) { Name = "tsbRefresh" });
            tools.Items.Add(new ToolStripButton("Test connection", null,
                (s, e) => Report(ConnectionDialog.TestConnection(ConnectionSettings.Current))) { Name = "tsbTest" });

            StatusStrip status = new StatusStrip { Name = "statusMain" };
            status.Items.Add(lblStatus);

            Controls.AddRange(new Control[] { tabMain, tools, menu, status });
            MainMenuStrip = menu;
            tabMain.SelectedIndexChanged += (sender, e) => Reload();
            Load += (sender, e) => Reload();
        }

        private static ToolStripMenuItem Item(string name, string text, Action click)
        {
            ToolStripMenuItem item = new ToolStripMenuItem(text) { Name = name };
            item.Click += (sender, e) => click();
            return item;
        }

        private void AddTab(string name, string text, Control page)
        {
            TabPage tab = new TabPage(text) { Name = name, UseVisualStyleBackColor = true };
            tab.Controls.Add(page);
            tabMain.TabPages.Add(tab);
        }

        private void Report(string message) => lblStatus.Text = message;

        private void Reload()
        {
            switch (tabMain.SelectedIndex)
            {
                case 0: studentsPage.Reload(); break;
                case 1: coursesPage.Reload(); break;
                case 2: enrolmentPage.Reload(); break;
                default: reportsPage.Reload(); break;
            }
        }

        private void ShowConnection()
        {
            using ConnectionDialog dialog = new ConnectionDialog();
            if (dialog.ShowDialog(this) == DialogResult.OK)
            {
                Reload();
            }
        }
    }
}
