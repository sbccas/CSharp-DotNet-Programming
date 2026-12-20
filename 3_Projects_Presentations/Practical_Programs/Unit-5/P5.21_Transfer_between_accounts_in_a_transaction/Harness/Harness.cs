// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using TransactionTransfer;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        CheckBox fail = Kit.Find<CheckBox>("chkFail");
        void Run(string amount, bool simulate)
        {
            Kit.Set("txtAmount", amount);
            fail.Checked = simulate;
            Kit.Click("btnTransfer");
            Kit.Print($"{amount}{(simulate ? " with failure" : "")}", $"{Kit.Text("lblStatus")} Balances: {DbKit.Rows("SELECT Balance FROM dbo.Account ORDER BY AccountId")}");
        }
        Run("100", false);
        Run("50", true);
        Run("1000", false);
        Run("-5", false);
    });
}
