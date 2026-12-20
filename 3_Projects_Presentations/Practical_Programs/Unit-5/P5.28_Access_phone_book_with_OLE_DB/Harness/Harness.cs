// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using AccessPhoneBook;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        form.DatabasePath = Path.Combine(Kit.Temp, "book.accdb");
        void Act(string button, string name, string phone)
        {
            Kit.Set("txtName", name);
            Kit.Set("txtPhone", phone);
            Kit.Click(button);
            Kit.Print($"{button.Substring(3)} {name}", Kit.Text("lblStatus"));
        }
        Act("btnOpen", "", "");
        Act("btnAdd", "Asha", "90000 11111");
        Act("btnAdd", "Ravi D'Costa", "90000 22222");
        Act("btnUpdate", "Asha", "90000 33333");
        Act("btnDelete", "Ravi D'Costa", "");
        Act("btnAdd", "", "");
        DataTable table = (DataTable)Kit.Find<DataGridView>("dgvBook").DataSource!;
        Kit.Print("Rows", string.Join("; ", table.Rows.Cast<DataRow>().Select(r => $"{r["FullName"]} {r["Phone"]}")));
        System.Data.OleDb.OleDbConnection.ReleaseObjectPool();
    });
}
