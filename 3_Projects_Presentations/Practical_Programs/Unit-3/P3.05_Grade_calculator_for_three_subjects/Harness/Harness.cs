// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using GradeCalculatorForThreeSubjects;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        void Run(string a, string b, string c)
        {
            Kit.Set("txtMarks0", a);
            Kit.Set("txtMarks1", b);
            Kit.Set("txtMarks2", c);
            Kit.Click("btnCalculate");
            Kit.Print($"{a}, {b}, {c}", Kit.Text("lblResult").Replace("\n", " | "));
        }
        Run("80", "75", "91");
        Run("90", "30", "88");
        Run("45", "50", "40");
        Run("101", "50", "50");
    });
}
