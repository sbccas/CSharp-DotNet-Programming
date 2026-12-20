// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using PictureBoxDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        PictureBox view = Kit.Find<PictureBox>("picView");
        ComboBox mode = Kit.Find<ComboBox>("cboMode");
        Kit.Print("Sample size", view.Image!.Width + " x " + view.Image.Height);
        mode.SelectedItem = PictureBoxSizeMode.StretchImage;
        Kit.Print("SizeMode", view.SizeMode);
        string good = Path.Combine(Kit.Temp, "square.png");
        using (Bitmap square = new Bitmap(40, 40)) { square.Save(good, System.Drawing.Imaging.ImageFormat.Png); }
        string bad = Path.Combine(Kit.Temp, "notes.png");
        File.WriteAllText(bad, "this is not a picture");
        form.LoadPicture(good);
        Kit.Print("Good file", Kit.Text("lblStatus"));
        File.Delete(good);
        Kit.Print("File can be deleted after loading", !File.Exists(good));
        form.LoadPicture(bad);
        Kit.Print("Bad file", Kit.Text("lblStatus"));
        form.LoadPicture(Path.Combine(Kit.Temp, "missing.png"));
        Kit.Print("Missing file", Kit.Text("lblStatus"));
    });
}
