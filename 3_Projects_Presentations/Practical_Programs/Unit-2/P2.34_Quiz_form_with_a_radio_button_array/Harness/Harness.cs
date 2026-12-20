// Automated runtime check of QuizForm. It is not part of the student program.
// It shows the form invisibly, operates its controls and prints what they display. With a file path as
// the first argument it also saves a picture of the form.
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Linq;
using System.Windows.Forms;
using QuizApp;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args)
    {
        ApplicationConfiguration.Initialize();
        using QuizForm form = new QuizForm();
        form.ShowInTaskbar = false;
        form.Opacity = 0;
        int exitCode = 1;

        Control Find(string name) => form.Controls.Find(name, true).Single();
        string Text(string name) => Find(name).Text;
        void Click(string name) => ((Button)Find(name)).PerformClick();
        void Choose(string name) => ((RadioButton)Find(name)).Checked = true;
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
                Print(Text("lblQuestion"));
                Print("Next enabled: " + Find("btnNext").Enabled);
                Choose("rdo1");
                Print("Next enabled after a choice: " + Find("btnNext").Enabled);
                Click("btnNext");
                Print(Text("lblQuestion"));
                Print("Next enabled: " + Find("btnNext").Enabled);
                Choose("rdo2"); Click("btnNext");
                Print(Text("lblQuestion"));
                Choose("rdo0"); Choose("rdo2"); Click("btnNext");
                Print(Text("lblQuestion"));
                Print("Visible options: " + form.Controls.OfType<RadioButton>().Count(r => r.Visible));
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
