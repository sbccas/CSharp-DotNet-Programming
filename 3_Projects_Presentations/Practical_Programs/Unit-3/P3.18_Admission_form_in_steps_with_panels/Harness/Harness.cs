// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using AdmissionFormInStepsWithPanels;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Kit.Click("btnNext");
        Kit.Print("Message", Kit.Text("lblMessage"));
        Kit.Set("txtName", "Meera");
        Kit.Click("btnNext");
        Kit.Print("Second page visible", Kit.Find("pnlStep2").Visible);
        Kit.Print("Confirm", Kit.Text("lblConfirm"));
        Kit.Click("btnBack");
        Kit.Print("Name kept", Kit.Text("txtName"));
        Kit.Print("First page visible", Kit.Find("pnlStep1").Visible);
    });
}
