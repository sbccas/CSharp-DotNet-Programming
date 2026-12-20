// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using RenameWithInputBoxStyleDialogAndConfirm;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        Button rename = (Button)Kit.Find("btnRename");
        Kit.ModalForm(() => rename.PerformClick(), dialog => ((Button)dialog.Controls["btnCancel"]!).PerformClick());
        Kit.Print("After Cancel", Kit.Text("lblName"));
        // OK with a name opens the confirmation box; answering No keeps the old name, Yes applies it.
        foreach (DialogResult answer in new[] { DialogResult.No, DialogResult.Yes })
        {
            Kit.DialogInfo confirm = Kit.Dialog(() => Kit.ModalForm(() => rename.PerformClick(), dialog =>
            {
                dialog.Controls["txtInput"]!.Text = "Coder";
                ((Button)dialog.Controls["btnOk"]!).PerformClick();
            }), answer);
            Kit.Print("Asked", confirm.Message);
            Kit.Print("After " + answer, Kit.Text("lblName"));
        }
    });
}
