// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using QuickLinkPanelWithLinkLabel;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        LinkLabel forms = Kit.Find<LinkLabel>("lnkForms");
        Kit.Print("Visited before", forms.LinkVisited);
        Kit.Mouse(forms, 10, 6);
        Kit.Print("Visited after", forms.LinkVisited);
        Kit.Print("Address", Kit.Text("lblAddress"));
    });
}
