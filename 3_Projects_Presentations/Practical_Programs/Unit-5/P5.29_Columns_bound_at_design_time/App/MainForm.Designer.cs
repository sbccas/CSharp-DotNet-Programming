namespace DesignTimeGrid
{
    public partial class MainForm
    {
        private System.ComponentModel.IContainer components = null!;
        private System.Windows.Forms.BindingSource studentSource = null!;
        private System.Windows.Forms.DataGridView dgvStudents = null!;
        private System.Windows.Forms.DataGridViewTextBoxColumn colRoll = null!;
        private System.Windows.Forms.DataGridViewTextBoxColumn colName = null!;
        private System.Windows.Forms.DataGridViewTextBoxColumn colCity = null!;
        private System.Windows.Forms.Label lblStatus = null!;

        protected override void Dispose(bool disposing)
        {
            if (disposing && components != null)
            {
                components.Dispose();
            }

            base.Dispose(disposing);
        }

        // The statements below are the kind the Visual Studio designer writes when
        // columns are added and their DataPropertyName is set in the property window.
        private void InitializeComponent()
        {
            components = new System.ComponentModel.Container();
            studentSource = new System.Windows.Forms.BindingSource(components);
            dgvStudents = new System.Windows.Forms.DataGridView();
            colRoll = new System.Windows.Forms.DataGridViewTextBoxColumn();
            colName = new System.Windows.Forms.DataGridViewTextBoxColumn();
            colCity = new System.Windows.Forms.DataGridViewTextBoxColumn();
            lblStatus = new System.Windows.Forms.Label();
            ((System.ComponentModel.ISupportInitialize)studentSource).BeginInit();
            ((System.ComponentModel.ISupportInitialize)dgvStudents).BeginInit();
            SuspendLayout();

            dgvStudents.AllowUserToAddRows = false;
            dgvStudents.AutoGenerateColumns = false;
            dgvStudents.Columns.AddRange(new System.Windows.Forms.DataGridViewColumn[] { colRoll, colName, colCity });
            dgvStudents.DataSource = studentSource;
            dgvStudents.Location = new System.Drawing.Point(12, 12);
            dgvStudents.Name = "dgvStudents";
            dgvStudents.ReadOnly = true;
            dgvStudents.Size = new System.Drawing.Size(440, 210);

            colRoll.DataPropertyName = "RollNo";
            colRoll.HeaderText = "Roll no";
            colRoll.Name = "colRoll";

            colName.DataPropertyName = "FullName";
            colName.HeaderText = "Student name";
            colName.Name = "colName";
            colName.Width = 160;

            colCity.DataPropertyName = "City";
            colCity.HeaderText = "City";
            colCity.Name = "colCity";

            lblStatus.Location = new System.Drawing.Point(12, 230);
            lblStatus.Name = "lblStatus";
            lblStatus.Size = new System.Drawing.Size(440, 24);

            ClientSize = new System.Drawing.Size(464, 264);
            Controls.Add(dgvStudents);
            Controls.Add(lblStatus);
            Name = "MainForm";
            Text = "Design-time columns";
            ((System.ComponentModel.ISupportInitialize)studentSource).EndInit();
            ((System.ComponentModel.ISupportInitialize)dgvStudents).EndInit();
            ResumeLayout(false);
        }
    }
}
