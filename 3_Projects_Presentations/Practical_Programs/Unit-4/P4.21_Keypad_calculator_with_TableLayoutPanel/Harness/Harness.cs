// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using KeypadCalculatorWithTableLayoutPanel;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        void Press(string names)
        {
            foreach (string name in names.Split(' ')) Kit.Click(name);
        }
        Press("k1 k2 kPlus k3 kTimes k4 kEquals");
        Kit.Print("12 + 3 * 4", Kit.Text("lblDisplay"));
        Press("kClear k9 kMinus k1 k5 kEquals");
        Kit.Print("9 - 15", Kit.Text("lblDisplay"));
        int width = Kit.Find("k7").Width;
        Kit.Form.ClientSize = new Size(320, 260);
        Kit.Pump(100);
        Kit.Print("Keys grew", Kit.Find("k7").Width > width);
    });
}
