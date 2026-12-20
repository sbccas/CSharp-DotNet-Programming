using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace MoveStudentsBetweenTwoLists
{
    public class MainForm : Form
    {
        private readonly ListBox lstPresent = new ListBox { Name = "lstPresent", Location = new Point(12, 36), Size = new Size(110, 110), Sorted = true };
        private readonly ListBox lstAbsent = new ListBox { Name = "lstAbsent", Location = new Point(178, 36), Size = new Size(110, 110), Sorted = true };
        private readonly Label lblCount = new Label { Name = "lblCount", Location = new Point(12, 12), AutoSize = true };

        public MainForm()
        {
            Text = "Attendance";
            ClientSize = new Size(300, 160);
            lstPresent.Items.AddRange(new object[] { "Asha", "Farhan", "Meera", "Ravi" });
            Button btnToAbsent = new Button { Name = "btnToAbsent", Text = ">", Location = new Point(130, 58), Width = 40 };
            Button btnToPresent = new Button { Name = "btnToPresent", Text = "<", Location = new Point(130, 94), Width = 40 };
            btnToAbsent.Click += (sender, e) => MoveName(lstPresent, lstAbsent);
            btnToPresent.Click += (sender, e) => MoveName(lstAbsent, lstPresent);
            Controls.AddRange(new Control[] { lstPresent, lstAbsent, btnToAbsent, btnToPresent, lblCount });
            ShowCount();
        }

        private void MoveName(ListBox from, ListBox to)
        {
            if (from.SelectedItem is string name)
            {
                from.Items.Remove(name);
                to.Items.Add(name);
                ShowCount();
            }
        }

        private void ShowCount() => lblCount.Text = $"Present {lstPresent.Items.Count}, absent {lstAbsent.Items.Count}";
    }
}
