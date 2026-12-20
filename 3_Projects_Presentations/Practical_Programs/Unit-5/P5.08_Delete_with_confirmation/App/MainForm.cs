using System;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

namespace DeleteRecord
{
    public class MainForm : Form
    {
        private readonly TextBox txtRoll = new TextBox { Name = "txtRoll", Location = new Point(80, 12), Width = 90 };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(12, 48), Size = new Size(300, 40), Text = "Ready" };

        public MainForm()
        {
            Text = "Delete a student";
            ClientSize = new Size(324, 96);
            Controls.Add(new Label { Text = "Roll no:", AutoSize = true, Location = new Point(12, 15) });
            Button btnDelete = new Button { Name = "btnDelete", Text = "&Delete...", Location = new Point(182, 11) };
            btnDelete.Click += btnDelete_Click;
            Controls.AddRange(new Control[] { txtRoll, btnDelete, lblStatus });
        }

        private void btnDelete_Click(object? sender, EventArgs e)
        {
            if (!int.TryParse(txtRoll.Text, out int roll))
            {
                lblStatus.Text = "Enter a roll number.";
                return;
            }

            try
            {
                using SqlConnection connection = new SqlConnection(Db.ConnectionString);
                connection.Open();
                using SqlCommand find = new SqlCommand("SELECT FullName FROM dbo.Student WHERE RollNo = @RollNo", connection);
                find.Parameters.Add("@RollNo", SqlDbType.Int).Value = roll;
                if (find.ExecuteScalar() is not string name)
                {
                    lblStatus.Text = "No student has that roll number.";
                    return;
                }

                DialogResult answer = MessageBox.Show(this, $"Delete {name} (roll {roll})?", "Confirm delete",
                    MessageBoxButtons.YesNo, MessageBoxIcon.Warning, MessageBoxDefaultButton.Button2);
                if (answer != DialogResult.Yes)
                {
                    lblStatus.Text = "Nothing was deleted.";
                    return;
                }

                using SqlCommand delete = new SqlCommand("DELETE FROM dbo.Student WHERE RollNo = @RollNo", connection);
                delete.Parameters.Add("@RollNo", SqlDbType.Int).Value = roll;
                lblStatus.Text = $"{delete.ExecuteNonQuery()} row deleted.";
            }
            catch (SqlException ex)
            {
                lblStatus.Text = "Database error " + ex.Number + ".";
            }
        }
    }
}
