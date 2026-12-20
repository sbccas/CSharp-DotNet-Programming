// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using LoginCheckWithErrorProvider;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        Kit.Click("btnSignIn");
        Kit.Print("Result after empty", Kit.Text("lblResult").Length);
        for (int i = 0; i < 3; i++)
        {
            Kit.Set("txtUser", "demo");
            Kit.Set("txtPass", "wrong");
            Kit.Click("btnSignIn");
            Kit.Print("Result", Kit.Text("lblResult"));
        }
        Kit.Print("Button enabled", Kit.Find("btnSignIn").Enabled);
    });
}
