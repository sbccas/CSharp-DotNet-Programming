// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using ToolStripDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Kit.Print("Add enabled at start", Kit.Item("tsbAdd").Enabled);
        Kit.Set("txtName", "Asha");
        Kit.Print("Add enabled with a name", Kit.Item("tsbAdd").Enabled);
        Kit.ClickItem("tsbAdd");
        Kit.ClickItem("tsbUpper");
        Kit.Set("txtName", "Ravi");
        Kit.ClickItem("tsbAdd");
        ListBox list = Kit.Find<ListBox>("lstNames");
        Kit.Print("Names", string.Join(", ", list.Items.Cast<string>()));
        ToolStripComboBox size = (ToolStripComboBox)Kit.Item("cboSize");
        size.SelectedIndex = 2;
        Kit.Print("List font size", list.Font.Size);
    });
}
