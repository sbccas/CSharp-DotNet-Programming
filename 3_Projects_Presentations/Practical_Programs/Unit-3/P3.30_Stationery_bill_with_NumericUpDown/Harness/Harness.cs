// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using StationeryBillWithNumericUpDown;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        NumericUpDown quantity = (NumericUpDown)Kit.Find("numQuantity");
        quantity.Value = 3;
        Kit.Click("btnAdd");
        Kit.Find<ComboBox>("cboItem").SelectedIndex = 1;
        quantity.Value = 10;
        Kit.Click("btnAdd");
        Kit.Print("Lines", Kit.Find<ListView>("lvwBill").Items.Count);
        Kit.Print("Total", Kit.Text("lblTotal"));
        Kit.Click("btnNew");
        Kit.Print("New", Kit.Text("lblTotal"));
    });
}
