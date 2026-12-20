// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using FlowLayoutPanelDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        int InFirstRow() => Enumerable.Range(1, 12).Count(n => Kit.Find("seat" + n).Top == Kit.Find("seat1").Top);
        Kit.Print("Seats in the first row", InFirstRow());
        Kit.Form.ClientSize = new Size(200, 260);
        Kit.Pump(100);
        Kit.Print("After narrowing the form", InFirstRow());
        Kit.Click("seat3");
        Kit.Click("seat5");
        Kit.Print("Status", Kit.Text("lblPicked"));
        Kit.Print("Seat 3 enabled", Kit.Find("seat3").Enabled);
        Kit.Find<CheckBox>("chkDown").Checked = true;
        Kit.Pump(100);
        Kit.Print("Seats in the first row, top to bottom", InFirstRow() < 12);
        Kit.Print("Seat 2 below seat 1", Kit.Find("seat2").Top > Kit.Find("seat1").Top);
    });
}
