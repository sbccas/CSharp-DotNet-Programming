// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using ToolbarDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        TextBox note = Kit.Find<TextBox>("txtNote");
        Kit.ClickItem("tsbNew");
        Kit.Print("After New", note.Text);
        Kit.ClickItem("tsbBold");
        Kit.Print("Bold on", note.Font.Bold);
        Kit.ClickItem("tsbBold");
        Kit.Print("Bold off again", note.Font.Bold);
        Kit.ClickItem("tsbClear");
        Kit.Print("Characters after Clear", note.TextLength);
    });
}
