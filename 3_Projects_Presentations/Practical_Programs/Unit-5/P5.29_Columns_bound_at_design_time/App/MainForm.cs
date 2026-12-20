using System;
using System.Data;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace DesignTimeGrid
{
    public partial class MainForm : Form
    {
        public MainForm()
        {
            InitializeComponent();
            Load += MainForm_Load;
        }

        private void MainForm_Load(object? sender, EventArgs e)
        {
            try
            {
                using SqlDataAdapter adapter = new SqlDataAdapter(
                    "SELECT RollNo, FullName, City FROM dbo.Student ORDER BY RollNo", Db.ConnectionString);
                DataTable table = new DataTable();
                adapter.Fill(table);
                studentSource.DataSource = table;
                lblStatus.Text = $"{table.Rows.Count} students in {dgvStudents.Columns.Count} designed columns.";
            }
            catch (SqlException ex)
            {
                lblStatus.Text = "Database error " + ex.Number + ".";
            }
        }
    }
}
