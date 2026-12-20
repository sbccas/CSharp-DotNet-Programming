using System;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace RecordNavigation
{
    public class MainForm : Form
    {
        private readonly BindingSource source = new BindingSource();
        private readonly TextBox txtRoll = new TextBox { Name = "txtRoll", Location = new Point(80, 12), Width = 180, ReadOnly = true };
        private readonly TextBox txtName = new TextBox { Name = "txtName", Location = new Point(80, 44), Width = 180, ReadOnly = true };
        private readonly TextBox txtCity = new TextBox { Name = "txtCity", Location = new Point(80, 76), Width = 180, ReadOnly = true };
        private readonly Label lblPosition = new Label { Name = "lblPosition", Location = new Point(12, 146), Size = new Size(300, 24) };

        public MainForm()
        {
            Text = "Record navigation";
            ClientSize = new Size(324, 178);
            string[] captions = { "Roll no:", "Name:", "City:" };
            for (int i = 0; i < captions.Length; i++)
            {
                Controls.Add(new Label { Text = captions[i], AutoSize = true, Location = new Point(12, 15 + i * 32) });
            }

            AddButton("btnFirst", "|<", 12, () => source.MoveFirst());
            AddButton("btnPrevious", "<", 90, () => source.MovePrevious());
            AddButton("btnNext", ">", 168, () => source.MoveNext());
            AddButton("btnLast", ">|", 246, () => source.MoveLast());
            Controls.AddRange(new Control[] { txtRoll, txtName, txtCity, lblPosition });
            source.PositionChanged += (sender, e) => ShowPosition();
            Load += MainForm_Load;
        }

        private void AddButton(string name, string text, int left, Action move)
        {
            Button button = new Button { Name = name, Text = text, Location = new Point(left, 110), Width = 68 };
            button.Click += (sender, e) => move();
            Controls.Add(button);
        }

        private void MainForm_Load(object? sender, EventArgs e)
        {
            try
            {
                using SqlDataAdapter adapter = new SqlDataAdapter(
                    "SELECT RollNo, FullName, City FROM dbo.Student ORDER BY RollNo", Db.ConnectionString);
                DataTable table = new DataTable();
                adapter.Fill(table);
                source.DataSource = table;
                txtRoll.DataBindings.Add("Text", source, "RollNo");
                txtName.DataBindings.Add("Text", source, "FullName");
                txtCity.DataBindings.Add("Text", source, "City", true, DataSourceUpdateMode.Never, "(not given)");
                ShowPosition();
            }
            catch (SqlException ex)
            {
                lblPosition.Text = "Database error " + ex.Number + ".";
            }
        }

        private void ShowPosition() => lblPosition.Text = $"Record {source.Position + 1} of {source.Count}";
    }
}
