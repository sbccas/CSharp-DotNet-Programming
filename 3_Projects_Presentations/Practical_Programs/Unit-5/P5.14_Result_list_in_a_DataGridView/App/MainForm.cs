using System;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace GridFormatting
{
    public class MainForm : Form
    {
        private readonly DataGridView dgvResults = new DataGridView { Name = "dgvResults", Location = new Point(12, 12), Size = new Size(440, 170), ReadOnly = true, AllowUserToAddRows = false, RowHeadersVisible = false, AutoSizeColumnsMode = DataGridViewAutoSizeColumnsMode.Fill };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(12, 190), Size = new Size(440, 24) };

        public MainForm()
        {
            Text = "Results";
            ClientSize = new Size(464, 224);
            dgvResults.CellFormatting += dgvResults_CellFormatting;
            Controls.AddRange(new Control[] { dgvResults, lblStatus });
            Load += MainForm_Load;
        }

        private void MainForm_Load(object? sender, EventArgs e)
        {
            try
            {
                using SqlDataAdapter adapter = new SqlDataAdapter(
                    "SELECT RollNo AS [Roll no], FullName AS Name, Marks FROM dbo.Student ORDER BY RollNo", Db.ConnectionString);
                DataTable table = new DataTable();
                adapter.Fill(table);
                table.Columns.Add("Result", typeof(string), "IIF(Marks IS NULL, 'Absent', IIF(Marks >= 40, 'Pass', 'Fail'))");
                dgvResults.DataSource = table;
                lblStatus.Text = $"{table.Select("Result = 'Pass'").Length} of {table.Rows.Count} passed (practice rule: 40 or more).";
            }
            catch (SqlException ex)
            {
                lblStatus.Text = "Database error " + ex.Number + ".";
            }
        }

        private void dgvResults_CellFormatting(object? sender, DataGridViewCellFormattingEventArgs e)
        {
            if (dgvResults.Columns[e.ColumnIndex].Name == "Result" && e.Value as string == "Fail")
            {
                e.CellStyle!.ForeColor = Color.DarkRed;
            }
        }
    }
}
