// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using FileAndImageViewer;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        ListView list = Kit.Find<ListView>("lvwFiles");
        string folder = Path.Combine(Kit.Temp, "files");
        Directory.CreateDirectory(folder);
        foreach (string source in Directory.GetFiles(SampleFiles.Create())) File.Copy(source, Path.Combine(folder, Path.GetFileName(source)));
        File.WriteAllText(Path.Combine(folder, "ignored.exe"), "not listed");
        File.WriteAllText(Path.Combine(folder, "large.txt"), new string('a', 2100000));
        form.LoadFolder(folder);
        Kit.Print("Status", Kit.Item("lblStatus").Text);
        Kit.Print("Files", string.Join(", ", list.Items.Cast<ListViewItem>().Select(i => i.Text)));
        foreach (ListViewItem item in list.Items.Cast<ListViewItem>().ToList())
        {
            list.SelectedItems.Clear();
            item.Selected = true;
            string shown = Kit.Find("picPreview").Visible ? "picture" : Kit.Find("txtPreview").Visible ? "text" : "nothing";
            Kit.Print(item.Text, $"{Kit.Item("lblStatus").Text}; shows {shown}");
            if (item.Text == "scene.png") Kit.Shot("picture");
        }
        File.Delete(Path.Combine(folder, "scene.png"));
        Kit.Print("Picture file can be deleted while the viewer is open", !File.Exists(Path.Combine(folder, "scene.png")));
        form.LoadFolder(Path.Combine(Kit.Temp, "missing"));
        Kit.Print("Missing folder", Kit.Item("lblStatus").Text);
    });
}
