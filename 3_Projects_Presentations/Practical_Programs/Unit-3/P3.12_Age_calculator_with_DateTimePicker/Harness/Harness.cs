// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using AgeCalculatorWithDateTimePicker;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Kit.Click("btnCalculate");
        Kit.Print("Day before birthday", Kit.Text("lblResult"));
        Kit.Find<DateTimePicker>("dtpOn").Value = new DateTime(2026, 3, 15);
        Kit.Click("btnCalculate");
        Kit.Print("On birthday", Kit.Text("lblResult"));
        Kit.Find<DateTimePicker>("dtpBirth").Value = new DateTime(2027, 1, 1);
        Kit.Click("btnCalculate");
        Kit.Print("Future", Kit.Text("lblResult"));
    });
}
