// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using MenuStripDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        TextBox note = Kit.Find<TextBox>("txtNote");
        ToolStripMenuItem newItem = (ToolStripMenuItem)Kit.Item("mnuNew");
        Kit.Print("Shortcut of New", newItem.ShortcutKeys);
        Kit.ClickItem("mnuNew");
        Kit.Print("After New", note.Text);
        Kit.ClickItem("ctxUpper");
        Kit.Print("After context command", note.Text);
        Kit.ClickItem("mnuWrap");
        Kit.Print("Word wrap", note.WordWrap);
        Kit.ClickItem("mnuWrap");
        Kit.Print("Word wrap again", note.WordWrap);
        Kit.ClickItem("mnuClear");
        Kit.Print("Characters after Clear", note.TextLength);
    });
}
