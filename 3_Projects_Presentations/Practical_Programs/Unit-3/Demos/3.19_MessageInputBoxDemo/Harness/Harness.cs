// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using MessageInputBoxDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Kit.DialogInfo box = Kit.Dialog(() => Kit.Click("btnGreet"), DialogResult.OK, "message");
        Kit.Print("Message box title and text", box.Title + " / " + box.Message);
        Kit.Print(Kit.Text("lblResult"));
        box = Kit.Dialog(() => Kit.Click("btnDelete"), DialogResult.No, "confirm");
        Kit.Print("Question", box.Message);
        Kit.Print("Answer No", Kit.Text("lblResult"));
        Kit.Dialog(() => Kit.Click("btnDelete"), DialogResult.Yes);
        Kit.Print("Answer Yes", Kit.Text("lblResult"));
        Kit.ModalForm(() => Kit.Click("btnRename"), dialog =>
        {
            dialog.Controls["txtValue"]!.Text = "";
            ((Button)dialog.Controls["btnOk"]!).PerformClick();
            Kit.Print("Empty value keeps the dialog open", dialog.Visible);
            dialog.Controls["txtValue"]!.Text = "Record A";
            ((Button)dialog.Controls["btnOk"]!).PerformClick();
        }, "input");
        Kit.Print(Kit.Text("lblResult"));
        Kit.ModalForm(() => Kit.Click("btnRename"), dialog => ((Button)dialog.Controls["btnCancel"]!).PerformClick());
        Kit.Print(Kit.Text("lblResult"));
    });
}
