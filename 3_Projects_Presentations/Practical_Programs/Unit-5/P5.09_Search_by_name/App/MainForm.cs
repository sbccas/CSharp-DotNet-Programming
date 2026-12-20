using System;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace SearchRecords
{
    public class MainForm : Form
    {
        private readonly TextBox txtName = new TextBox { Name = "txtName", Location = new Point(12, 12), Width = 180, MaxLength = 60 };
        private readonly DataGridView dgvResult = new DataGridView { Name = "dgvResult", Location = new Point(12, 46), Size = new Size(400, 130), ReadOnly = true, AllowUserToAddRows = false, AutoSizeColumnsMode = DataGridViewAutoSizeColumnsMode.Fill };
        private readonly Label lblCount = new Label { Name = "lblCount", Location = new Point(12, 184), Size = new Size(400, 24), Text = "Type part of a name." };

        public MainForm()
        {
            Text = "Search by name";
            ClientSize = new Size(424, 214);
            Button btnSearch = new Button { Name = "btnSearch", Text = "&Search", Location = new Point(204, 11) };
            btnSearch.Click += btnSearch_Click;
            AcceptButton = btnSearch;
            Controls.AddRange(new Control[] { txtName, btnSearch, dgvResult, lblCount });
        }

        // %, _ and [ have a special meaning in LIKE; put them in brackets to search for the characters themselves.
        private static string EscapeLike(string text) => text.Replace("[", "[[]").Replace("%", "[%]").Replace("_", "[_]");

        private void btnSearch_Click(object? sender, EventArgs e)
        {
            try
            {
                using SqlDataAdapter adapter = new SqlDataAdapter(
                    "SELECT RollNo, FullName, City FROM dbo.Student WHERE FullName LIKE @Pattern ORDER BY FullName",
                    Db.ConnectionString);
                adapter.SelectCommand!.Parameters.Add("@Pattern", SqlDbType.NVarChar, 200).Value =
                    "%" + EscapeLike(txtName.Text.Trim()) + "%";
                DataTable table = new DataTable();
                adapter.Fill(table);
                dgvResult.DataSource = table;
                lblCount.Text = $"{table.Rows.Count} match(es).";
            }
            catch (SqlException ex)
            {
                lblCount.Text = "Database error " + ex.Number + ".";
            }
        }
    }
}
