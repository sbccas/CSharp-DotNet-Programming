// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using PictureSlideshowWithPictureBox;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Kit.Print("Start", Kit.Text("lblCaption"));
        Kit.Click("btnPrevious");
        Kit.Print("Previous from first", Kit.Text("lblCaption"));
        Kit.Click("btnNext");
        Kit.Click("btnNext");
        Kit.Print("Next twice", Kit.Text("lblCaption"));
        PictureBox view = Kit.Find<PictureBox>("picView");
        Kit.Print("Image size", view.Image!.Size);
        Kit.Find<ComboBox>("cboMode").SelectedIndex = 2;
        Kit.Print("Mode", view.SizeMode);
    });
}
