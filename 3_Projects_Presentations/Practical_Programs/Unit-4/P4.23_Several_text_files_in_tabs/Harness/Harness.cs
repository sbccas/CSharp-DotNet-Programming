// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using SeveralTextFilesInTabs;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        Button open = (Button)Kit.Find("btnOpen");
        Kit.Dialog(() => open.PerformClick(), DialogResult.Cancel);
        Kit.Print("After Cancel", Kit.Text("lblStatus"));
        string a = Path.Combine(Kit.Temp, "a.txt"), b = Path.Combine(Kit.Temp, "b.txt");
        File.WriteAllText(a, "alpha");
        File.WriteAllText(b, "beta");
        form.OpenFiles(new[] { a, b });
        Kit.Print("Status", Kit.Text("lblStatus"));
        form.OpenFiles(new[] { a, Path.Combine(Kit.Temp, "gone.txt") });
        Kit.Print("Status", Kit.Text("lblStatus"));
        TabControl tabs = Kit.Find<TabControl>("tabs");
        Kit.Print("Tabs", string.Join(", ", tabs.TabPages.Cast<TabPage>().Select(p => p.Text + "=" + p.Controls[0].Text)));
    });
}
