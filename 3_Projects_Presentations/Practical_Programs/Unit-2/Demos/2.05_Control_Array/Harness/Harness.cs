// Automated runtime check of MarksForm. It is not part of the lesson program.
// It shows the form, types marks into the text boxes, clicks each button and prints
// what the result label shows, then closes the form. With a file path as the first argument it
// also saves a picture of the form (used for the lesson figure).
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Linq;
using System.Windows.Forms;
using ControlArrayDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args)
    {
        ApplicationConfiguration.Initialize();
        using MarksForm form = new MarksForm();
        form.ShowInTaskbar = false;
        form.Opacity = 0;
        int exitCode = 1;

        form.Shown += (sender, e) =>
        {
            TextBox[] boxes = form.Controls.OfType<TextBox>().OrderBy(b => b.Name).ToArray();
            Label result = form.Controls.OfType<Label>().Single();
            Button Find(string name) => form.Controls.OfType<Button>().Single(b => b.Name == name);

            Console.WriteLine("Text boxes: " + boxes.Length);
            Console.WriteLine("Buttons: " + form.Controls.OfType<Button>().Count());

            boxes[0].Text = "40";
            boxes[1].Text = "55";
            boxes[2].Text = "abc";

            Find("btnTotal").PerformClick();
            Console.WriteLine(result.Text);
            if (args.Length > 0)
            {
                form.Opacity = 1;
                form.Refresh();
                using Bitmap picture = new Bitmap(form.Width, form.Height);
                form.DrawToBitmap(picture, new Rectangle(0, 0, form.Width, form.Height));
                picture.Save(args[0], ImageFormat.Png);
            }

            Find("btnHighest").PerformClick();
            Console.WriteLine(result.Text);
            Find("btnClear").PerformClick();
            Console.WriteLine(result.Text);
            Console.WriteLine("Boxes after Clear: " + string.Join(",", boxes.Select(b => b.Text)));

            exitCode = 0;
            form.Close();
        };

        Application.Run(form);
        return exitCode;
    }
}
