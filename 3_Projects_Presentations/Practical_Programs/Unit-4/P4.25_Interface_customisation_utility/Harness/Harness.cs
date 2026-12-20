// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using InterfaceCustomisationUtility;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        Label preview = Kit.Find<Label>("lblPreview");
        preview.Font = new Font("Arial", 14);
        preview.BackColor = Color.LightBlue;
        string path = Path.Combine(Kit.Temp, "settings.txt");
        form.SaveSettings(path);
        Kit.Print("Saved", string.Join(" | ", File.ReadAllLines(path).Take(2)));
        preview.Font = new Font("Consolas", 10);
        preview.BackColor = Color.White;
        form.LoadSettings(path);
        Kit.Print("Status", Kit.Text("lblStatus"));
        Kit.Print("Font", $"{preview.Font.Name} {preview.Font.Size}");
        Kit.Print("Colour restored", preview.BackColor.ToArgb() == Color.LightBlue.ToArgb());
        File.WriteAllText(path, "damaged");
        form.LoadSettings(path);
        Kit.Print("Damaged", Kit.Text("lblStatus"));
    });
}
