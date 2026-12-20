// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using DataSetReport;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        Kit.Click("btnBuild");
        foreach (TreeNode node in Kit.Find<TreeView>("tvwSchool").Nodes)
        {
            Kit.Print(node.Text, string.Join(", ", node.Nodes.Cast<TreeNode>().Select(n => n.Text)));
        }
        Kit.Print(Kit.Text("lblStatus"));
    });
}
