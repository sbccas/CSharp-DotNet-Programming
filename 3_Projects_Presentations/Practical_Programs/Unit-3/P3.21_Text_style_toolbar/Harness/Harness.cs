// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using TextStyleToolbar;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        TextBox box = Kit.Find<TextBox>("txtText");
        Kit.ClickItem("tsbBold");
        Kit.Print("Style", box.Font.Style);
        Kit.ClickItem("tsbItalic");
        Kit.Print("Style", box.Font.Style);
        Kit.ClickItem("tsbBold");
        Kit.Print("Style", box.Font.Style);
        Kit.ClickItem("tsbClear");
        Kit.Print("Characters", box.TextLength);
    });
}
