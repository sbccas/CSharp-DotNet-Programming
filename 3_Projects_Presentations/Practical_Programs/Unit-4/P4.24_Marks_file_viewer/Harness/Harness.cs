// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using MarksFileViewer;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        form.LoadMarks(new[] { "Asha,78", "Ravi, 64", "broken line", "Meera,191", "Farhan,82" });
        Kit.Print("Summary", Kit.Text("lblSummary"));
        ListView list = Kit.Find<ListView>("lvwMarks");
        Kit.Print("Second row", list.Items[1].Text + " " + list.Items[1].SubItems[1].Text);
        form.LoadMarks(new string[0]);
        Kit.Print("Empty file", Kit.Text("lblSummary"));
    });
}
