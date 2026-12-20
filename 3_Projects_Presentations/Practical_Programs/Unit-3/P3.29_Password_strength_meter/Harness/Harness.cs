// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using PasswordStrengthMeter;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Kit.Print("Start", Kit.Text("lblVerdict"));
        foreach (string sample in new[] { "abc", "Abcdefgh", "Abc1!", "Abcdefg1!" })
        {
            Kit.Set("txtPass", sample);
            Kit.Print(sample, $"{Kit.Text("lblVerdict")} ({Kit.Find<ProgressBar>("prgStrength").Value}/4)");
        }
        Kit.Find<CheckBox>("chkShow").Checked = true;
        Kit.Print("Hidden", Kit.Find<TextBox>("txtPass").UseSystemPasswordChar);
    });
}
