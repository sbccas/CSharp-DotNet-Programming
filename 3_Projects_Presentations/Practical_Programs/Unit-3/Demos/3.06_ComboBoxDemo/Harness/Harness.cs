// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using ComboBoxDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        ComboBox course = Kit.Find<ComboBox>("cboCourse");
        ComboBox semester = Kit.Find<ComboBox>("cboSemester");
        Kit.Print("At start", Kit.Text("lblChoice") + " (index " + course.SelectedIndex + ")");
        course.SelectedIndex = 0;
        Kit.Print("Course 0", Kit.Text("lblChoice") + ", semesters: " + semester.Items.Count);
        semester.SelectedIndex = 3;
        Kit.Print("Semester", Kit.Text("lblChoice"));
        course.SelectedIndex = 1;
        Kit.Print("Course 1", Kit.Text("lblChoice") + ", semesters: " + semester.Items.Count);
        course.Text = "B.Com.";
        Kit.Print("Typing an unknown value is ignored", course.SelectedItem);
    });
}
