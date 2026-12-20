// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using PanelDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Panel personal = Kit.Find<Panel>("pnlPersonal");
        Panel academic = Kit.Find<Panel>("pnlAcademic");
        Kit.Print("Visible at start", "personal " + personal.Visible + ", academic " + academic.Visible);
        Kit.Set("txtName", "Meera");
        Kit.Click("btnAcademic");
        Kit.Print("After Academic", "personal " + personal.Visible + ", academic " + academic.Visible);
        Kit.Print("Controls in the academic panel", academic.Controls.Count);
        Kit.Print("Vertical scroll bar needed", academic.VerticalScroll.Visible);
        Kit.Click("btnPersonal");
        Kit.Print("Name kept", Kit.Text("txtName"));
        personal.Enabled = false;
        Kit.Print("Name box enabled when panel is disabled", Kit.Find("txtName").Enabled);
    });
}
