// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using LinkLabelDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        string opened = "(nothing)";
        form.OpenAddress = address => opened = address;   // no browser is started during the check
        LinkLabel help = Kit.Find<LinkLabel>("lnkHelp");
        LinkLabel docs = Kit.Find<LinkLabel>("lnkDocs");
        Kit.Print("Visited at start", help.LinkVisited);
        Kit.Mouse(help, 5, 5);
        Kit.Print("After clicking help", Kit.Text("lblMessage"));
        Kit.Print("Help visited", help.LinkVisited);
        Kit.Mouse(docs, 5, 5);
        Kit.Print("Click outside the link area", opened);
        Kit.Mouse(docs, docs.Width / 2, docs.Height / 2);
        Kit.Print("Click inside the link area", opened);
        Kit.Print("Message", Kit.Text("lblMessage"));
    });
}
