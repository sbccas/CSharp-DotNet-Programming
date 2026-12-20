// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using TabControlDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        TabControl tabs = Kit.Find<TabControl>("tabs");
        void ClickTab(int index)
        {
            Rectangle area = tabs.GetTabRect(index);
            Kit.Mouse(tabs, area.Left + area.Width / 2, area.Top + area.Height / 2);
        }

        ClickTab(2);
        Kit.Print("Page after clicking Summary without a name", tabs.SelectedIndex);
        Kit.Print("Message", Kit.Text("lblMessage"));
        txtSet();
        ClickTab(1);
        Kit.Print("Message", Kit.Text("lblMessage"));
        ((NumericUpDown)Kit.Find("numMarks")).Value = 84;
        ClickTab(2);
        Kit.Print("Page", tabs.SelectedIndex);
        Kit.Print("Summary", Kit.Text("lblSummary"));

        void txtSet() => Kit.Find("txtName").Text = "Meera";
    });
}
