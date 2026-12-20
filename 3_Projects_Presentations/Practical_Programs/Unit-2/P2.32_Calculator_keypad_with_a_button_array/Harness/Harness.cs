// Automated runtime check of KeypadForm. It is not part of the student program.
// It shows the form invisibly, operates its controls and prints what they display. With a file path as
// the first argument it also saves a picture of the form.
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Linq;
using System.Windows.Forms;
using KeypadCalculator;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args)
    {
        ApplicationConfiguration.Initialize();
        using KeypadForm form = new KeypadForm();
        form.ShowInTaskbar = false;
        form.Opacity = 0;
        int exitCode = 1;

        Control Find(string name) => form.Controls.Find(name, true).Single();
        string Text(string name) => Find(name).Text;
        void Click(string name) => ((Button)Find(name)).PerformClick();
        void Print(string line) => Console.WriteLine(line);

        form.Shown += (sender, e) =>
        {
            try
            {
                if (args.Length > 0)
                {
                    form.Opacity = 1;
                    form.Refresh();
                    using Bitmap picture = new Bitmap(form.Width, form.Height);
                    form.DrawToBitmap(picture, new Rectangle(0, 0, form.Width, form.Height));
                    picture.Save(args[0], ImageFormat.Png);
                }
                Click("btn1"); Click("btn2"); Click("btn0");
                Print("Display after 1, 2, 0: " + Text("txtDisplay"));
                Click("btnAdd");
                Print(Text("lblTotal"));
                Click("btn5"); Click("btnAdd");
                Print(Text("lblTotal"));
                Click("btnAdd");
                Print("Empty display added: " + Text("lblTotal"));
                for (int i = 0; i < 12; i++) { Click("btn9"); }
                Print("Digits accepted: " + Text("txtDisplay").Length);
                Click("btnClear");
                Print("After C: " + Text("lblTotal") + ", display length " + Text("txtDisplay").Length);
                exitCode = 0;
            }
            catch (Exception ex)
            {
                Console.WriteLine("Check failed: " + ex.Message);
            }
            form.Close();
        };

        Application.Run(form);
        return exitCode;
    }
}
