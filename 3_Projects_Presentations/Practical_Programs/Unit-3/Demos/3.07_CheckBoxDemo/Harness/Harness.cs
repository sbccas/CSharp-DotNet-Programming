// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using CheckBoxDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        CheckBox tea = Kit.Find<CheckBox>("chkTea");
        CheckBox sandwich = Kit.Find<CheckBox>("chkSandwich");
        Button order = Kit.Find<Button>("btnOrder");
        tea.Checked = true;
        sandwich.Checked = true;
        Kit.Print("Tea and sandwich", Kit.Text("lblTotal"));
        tea.Checked = false;
        Kit.Print("Tea removed", Kit.Text("lblTotal"));
        Kit.Print("Order enabled before agreeing", order.Enabled);
        Kit.Find<CheckBox>("chkAgree").Checked = true;
        Kit.Print("Order enabled after agreeing", order.Enabled);
        Kit.Click("btnOrder");
        Kit.Print("Result", Kit.Text("lblTotal"));
        tea.CheckState = CheckState.Indeterminate;
        Kit.Print("Indeterminate counts as Checked", tea.Checked);
    });
}
