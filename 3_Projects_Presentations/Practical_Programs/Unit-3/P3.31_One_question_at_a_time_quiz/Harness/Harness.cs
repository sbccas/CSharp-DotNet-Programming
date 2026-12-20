// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using OneQuestionAtATimeQuiz;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Kit.Click("btnNext");
        Kit.Print("No answer", Kit.Text("lblStatus"));
        foreach (int choice in new[] { 0, 0, 2 })
        {
            Kit.Find<RadioButton>("radOption" + choice).Checked = true;
            Kit.Click("btnNext");
            Kit.Print("Status", Kit.Text("lblStatus"));
        }
        Kit.Click("btnNext");
        Kit.Print("Restarted", Kit.Text("lblStatus"));
    });
}
