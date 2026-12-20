// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using SplitContainerDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        SplitContainer split = Kit.Find<SplitContainer>("split");
        ListBox list = Kit.Find<ListBox>("lstSubjects");
        list.SelectedIndex = 1;
        Kit.Print("Detail", Kit.Text("lblDetail"));
        Kit.Print("List width", split.SplitterDistance);
        int before = split.Panel2.Width;
        Kit.Form.ClientSize = new Size(560, 170);
        Kit.Pump(100);
        Kit.Print("List width after widening", split.SplitterDistance);
        Kit.Print("Detail side grew by", split.Panel2.Width - before);
        split.SplitterDistance = 200;
        Kit.Print("Title after moving the splitter", Kit.Form.Text);
        split.SplitterDistance = 20;
        Kit.Print("Distance after asking for 20", split.SplitterDistance);
    });
}
