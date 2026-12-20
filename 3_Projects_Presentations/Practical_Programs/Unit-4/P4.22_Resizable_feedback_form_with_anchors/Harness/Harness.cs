// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using ResizableFeedbackFormWithAnchors;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Control comment = Kit.Find("txtComment"), send = Kit.Find("btnSend"), name = Kit.Find("txtName");
        Size before = comment.Size;
        int nameWidth = name.Width;
        Point button = send.Location;
        Kit.Form.ClientSize = new Size(384, 254);
        Kit.Pump(100);
        Kit.Print("Name grew by", name.Width - nameWidth);
        Kit.Print("Comment grew by", $"{comment.Width - before.Width}, {comment.Height - before.Height}");
        Kit.Print("Send moved by", $"{send.Left - button.X}, {send.Top - button.Y}");
        Kit.Click("btnSend");
        Kit.Print("Status", Kit.Text("lblStatus"));
    });
}
