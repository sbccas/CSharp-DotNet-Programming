// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using TableLayoutPanelDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        TextBox name = Kit.Find<TextBox>("txtName");
        TextBox address = Kit.Find<TextBox>("txtAddress");
        Control save = Kit.Find("btnSave");
        int width = name.Width, height = address.Height;
        int saveX = save.PointToScreen(Point.Empty).X - Kit.Form.PointToScreen(Point.Empty).X;
        Kit.Form.ClientSize = new Size(440, 260);
        Kit.Pump(100);
        Kit.Print("Name box grew by", name.Width - width);
        Kit.Print("Address box grew in height by", address.Height - height);
        Kit.Print("Save button moved right by", save.PointToScreen(Point.Empty).X - Kit.Form.PointToScreen(Point.Empty).X - saveX);
        Kit.Click("btnSave");
        Kit.Print("Result", Kit.Text("lblResult"));
        Kit.Set("txtName", "Asha");
        Kit.Click("btnSave");
        Kit.Print("Result", Kit.Text("lblResult"));
        Kit.Click("btnClear");
        Kit.Print("Name length after Clear", name.TextLength);
    });
}
