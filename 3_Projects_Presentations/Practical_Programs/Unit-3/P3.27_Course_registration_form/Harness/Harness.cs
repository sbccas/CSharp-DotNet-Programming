// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using CourseRegistrationForm;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Kit.Click("btnRegister");
        Kit.Print("Missing", Kit.Text("lblSummary"));
        Kit.Set("txtName", "Asha");
        Kit.Find<ComboBox>("cboCourse").SelectedIndex = 1;
        Kit.Find<RadioButton>("radNoon").Checked = true;
        Kit.Find<CheckBox>("chkMusic").Checked = true;
        Kit.Click("btnRegister");
        Kit.Print("Summary", Kit.Text("lblSummary").Replace("\n", " | "));
        Kit.Click("btnReset");
        Kit.Print("Course index after reset", Kit.Find<ComboBox>("cboCourse").SelectedIndex);
        Kit.Print("Morning after reset", Kit.Find<RadioButton>("radMorning").Checked);
    });
}
