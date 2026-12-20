// Automated runtime check of SeatForm. It is not part of the student program.
// It shows the form invisibly, operates its controls and prints what they display. With a file path as
// the first argument it also saves a picture of the form.
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Linq;
using System.Windows.Forms;
using SeatBooking;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args)
    {
        ApplicationConfiguration.Initialize();
        using SeatForm form = new SeatForm();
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
                Print("Seats: " + form.Controls.OfType<Button>().Count());
                Print(Text("lblSummary"));
                Click("A1"); Click("B3"); Click("C4");
                Print(Text("lblSummary"));
                Print("B3 shows: " + Text("B3").Replace("\n", " "));
                Click("B3");
                Print("B3 shows: " + Text("B3").Replace("\n", " "));
                Print(Text("lblSummary"));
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
