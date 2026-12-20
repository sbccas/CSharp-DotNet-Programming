using System;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace DataGridObjectDemo
{
    // The syllabus names the DataGrid object. In modern .NET its place is taken by DataGridView, used here.
    public class MainForm : Form
    {
        private readonly DataGridView dgvStudents = new DataGridView
        {
            Name = "dgvStudents", Location = new Point(12, 12), Size = new Size(456, 190),
            ReadOnly = true, AllowUserToAddRows = false, RowHeadersVisible = false,
            SelectionMode = DataGridViewSelectionMode.FullRowSelect, MultiSelect = false,
            AutoSizeColumnsMode = DataGridViewAutoSizeColumnsMode.Fill
        };
        private readonly Label lblSelected = new Label { Name = "lblSelected", Location = new Point(12, 212), Size = new Size(456, 24), Text = "Nothing selected." };

        public MainForm()
        {
            Text = "DataGridView demo";
            ClientSize = new Size(480, 244);
            Controls.AddRange(new Control[] { dgvStudents, lblSelected });
            dgvStudents.CurrentCellChanged += dgvStudents_CurrentCellChanged;
            Load += MainForm_Load;
        }

        private void MainForm_Load(object? sender, EventArgs e)
        {
            try
            {
                using SqlDataAdapter adapter = new SqlDataAdapter(
                    "SELECT RollNo, FullName, City, Marks FROM dbo.Student ORDER BY RollNo", Db.ConnectionString);
                DataTable table = new DataTable();
                adapter.Fill(table);
                dgvStudents.DataSource = table;

                dgvStudents.Columns["RollNo"]!.HeaderText = "Roll no";
                dgvStudents.Columns["FullName"]!.HeaderText = "Name";
                dgvStudents.Columns["Marks"]!.DefaultCellStyle.Format = "0.00";
                dgvStudents.Columns["Marks"]!.DefaultCellStyle.NullValue = "Absent";
                dgvStudents.Columns["Marks"]!.DefaultCellStyle.Alignment = DataGridViewContentAlignment.MiddleRight;
            }
            catch (SqlException ex)
            {
                lblSelected.Text = "Database error: " + ex.Message;
            }
        }

        private void dgvStudents_CurrentCellChanged(object? sender, EventArgs e)
        {
            if (dgvStudents.CurrentRow?.DataBoundItem is DataRowView row)
            {
                lblSelected.Text = $"Selected: {row["RollNo"]} {row["FullName"]}";
            }
        }
    }
}
