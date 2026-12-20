// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using ShapeListToolbar;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        ListBox list = Kit.Find<ListBox>("lstShapes");
        Kit.Print("Undo enabled", Kit.Item("tsbUndo").Enabled);
        Kit.ClickItem("tsbCircle");
        Kit.ClickItem("tsbTriangle");
        Kit.ClickItem("tsbSquare");
        Kit.ClickItem("tsbUndo");
        Kit.Print("Shapes", string.Join(", ", list.Items.Cast<string>()));
        Kit.ClickItem("tsbUndo");
        Kit.ClickItem("tsbUndo");
        Kit.Print("Undo enabled", Kit.Item("tsbUndo").Enabled);
    });
}
