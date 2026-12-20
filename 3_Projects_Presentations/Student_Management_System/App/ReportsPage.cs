using System.Data;
using System.Text;

namespace StudentManagement
{
    internal sealed class ReportsPage : UserControl
    {
        private readonly CourseRepository courses = new CourseRepository();
        private readonly EnrollmentRepository enrolments = new EnrollmentRepository();
        private readonly Action<string> report;
        private readonly DataGridView dgvReport = Ui.Grid("dgvReport");
        private readonly ComboBox cboReportCourse = new ComboBox { Name = "cboReportCourse", Width = 250, DropDownStyle = ComboBoxStyle.DropDownList };
        private readonly Label lblSummary = new Label { Name = "lblSummary", Dock = DockStyle.Bottom, Height = 28, Padding = new Padding(6, 4, 0, 0) };

        public ReportsPage(Action<string> report)
        {
            this.report = report;
            FlowLayoutPanel top = Ui.Bar("pnlReport", cboReportCourse,
                Ui.Button("btnRunReport", "&Show", Run),
                Ui.Button("btnExport", "&Export CSV...", Export));
            Controls.AddRange(new Control[] { dgvReport, lblSummary, top });
        }

        public void Reload()
        {
            Ui.Try(report, () =>
            {
                cboReportCourse.Items.Clear();
                cboReportCourse.Items.Add(new Choice(0, "All courses"));
                cboReportCourse.Items.AddRange(courses.Choices().ToArray());

                cboReportCourse.SelectedIndex = 0;
                Run();
            });
        }

        private void Run()
        {
            Ui.Try(report, () =>
            {
                DataTable table = enrolments.Results(0, (cboReportCourse.SelectedItem as Choice)?.Id ?? 0);
                dgvReport.DataSource = table;
                Ui.Hide(dgvReport, "EnrollmentId");
                Ui.Hide(dgvReport, "CourseName");
                int marked = table.Select("Total IS NOT NULL").Length;
                int failed = table.Select("Grade = 'Fail'").Length;
                string average = marked == 0 ? "-" : $"{(decimal)table.Compute("AVG(Total)", "Total IS NOT NULL"):0.00}";
                lblSummary.Text = $"Rows {table.Rows.Count}, with marks {marked}, passed {marked - failed}, failed {failed}, average {average}.";
                report("Report shown.");
            });
        }

        private void Export()
        {
            using SaveFileDialog dialog = new SaveFileDialog { Filter = "CSV files (*.csv)|*.csv", DefaultExt = "csv", FileName = "results.csv" };
            if (dialog.ShowDialog(this) == DialogResult.OK)
            {
                ExportTo(dialog.FileName);
            }
        }

        internal bool ExportTo(string path)
        {
            if (dgvReport.DataSource is not DataTable table || table.Rows.Count == 0)
            {
                report("There is nothing to export.");
                return false;
            }

            StringBuilder text = new StringBuilder();
            text.AppendLine(string.Join(",", table.Columns.Cast<DataColumn>().Skip(1).Select(c => Rules.Csv(c.ColumnName))));
            foreach (DataRow row in table.Rows)
            {
                text.AppendLine(string.Join(",", row.ItemArray.Skip(1).Select(Rules.Csv)));
            }

            try
            {
                File.WriteAllText(path, text.ToString(), Encoding.UTF8);
                report($"Exported {table.Rows.Count} row(s).");
                return true;
            }
            catch (Exception ex) when (ex is IOException || ex is UnauthorizedAccessException)
            {
                report("The file could not be written.");
                return false;
            }
        }
    }
}
