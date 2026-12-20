// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using MarksListPrinter;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        using var document = form.CreateDocument();
        var pages = new System.Drawing.Printing.PreviewPrintController();
        document.PrintController = pages;
        document.Print();
        Kit.Print("Pages for 60 lines", pages.GetPreviewPageInfo().Length);
        ListBox list = Kit.Find<ListBox>("lstMarks");
        while (list.Items.Count > 25) list.Items.RemoveAt(25);
        pages = new System.Drawing.Printing.PreviewPrintController();
        document.PrintController = pages;
        document.Print();
        Kit.Print("Pages for 25 lines", pages.GetPreviewPageInfo().Length);
    });
}
