using System;
using System.Data;
using System.Drawing;
using System.Globalization;
using System.Windows.Forms;

namespace DataTableWork
{
    public class MainForm : Form
    {
        private readonly DataTable marks = new DataTable("Marks") { Locale = CultureInfo.InvariantCulture };
        private readonly DataGridView dgvMarks = new DataGridView { Name = "dgvMarks", Location = new Point(12, 46), Size = new Size(400, 130), ReadOnly = true, AllowUserToAddRows = false, AutoSizeColumnsMode = DataGridViewAutoSizeColumnsMode.Fill };
        private readonly Label lblSummary = new Label { Name = "lblSummary", Location = new Point(12, 184), Size = new Size(400, 40) };

        public MainForm()
        {
            Text = "DataTable manipulation";
            ClientSize = new Size(424, 234);
            DataColumn roll = marks.Columns.Add("RollNo", typeof(int));
            marks.Columns.Add("Name", typeof(string));
            marks.Columns.Add("Theory", typeof(int));
            marks.Columns.Add("Practical", typeof(int));
            marks.Columns.Add("Total", typeof(int), "Theory + Practical");   // computed column
            marks.PrimaryKey = new[] { roll };
            marks.Rows.Add(101, "Asha", 52, 27);
            marks.Rows.Add(102, "Ravi", 38, 22);
            marks.Rows.Add(103, "Neha", 63, 29);

            Button btnAdd = new Button { Name = "btnAdd", Text = "&Add Imran", Location = new Point(12, 12), Width = 100 };
            Button btnToppers = new Button { Name = "btnToppers", Text = "&Sort by total", Location = new Point(120, 12), Width = 110 };
            btnAdd.Click += btnAdd_Click;
            btnToppers.Click += (sender, e) => marks.DefaultView.Sort = "Total DESC";
            dgvMarks.DataSource = marks.DefaultView;
            Controls.AddRange(new Control[] { btnAdd, btnToppers, dgvMarks, lblSummary });
            Summarise();
        }

        private void btnAdd_Click(object? sender, EventArgs e)
        {
            if (marks.Rows.Find(104) != null)
            {
                lblSummary.Text = "Roll 104 is already in the table.";
                return;
            }

            marks.Rows.Add(104, "Imran", 45, 25);
            Summarise();
        }

        private void Summarise()
        {
            object highest = marks.Compute("MAX(Total)", "");
            int above = marks.Select("Total >= 75").Length;
            lblSummary.Text = $"{marks.Rows.Count} rows. Highest total {highest}. {above} with 75 or more.";
        }
    }
}
