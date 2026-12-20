// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using FormBasicsDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        ListBox log = Kit.Find<ListBox>("lstLog");
        string Last() => (string)log.Items[log.Items.Count - 1]!;
        Kit.Print("Title", Kit.Form.Text);
        Kit.Print("Events so far", string.Join(", ", log.Items.Cast<string>()));
        Kit.Click("btnGreet");
        Kit.Print("Empty name", Last());
        Kit.Set("txtName", "Asha");
        Kit.Click("btnGreet");
        Kit.Print("With a name", Last());
        Kit.Print("AcceptButton", ((Button)Kit.Form.AcceptButton!).Name);
        Kit.Form.ClientSize = new Size(430, 315);
        Kit.Print("List size after the form grows by 100 x 100", log.Width + " wide, grew: " + (log.Height > 100));
    });
}
