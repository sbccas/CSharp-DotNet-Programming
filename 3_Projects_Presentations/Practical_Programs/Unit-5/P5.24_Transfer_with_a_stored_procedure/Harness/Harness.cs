// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;
using ProcedureTransfer;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => DbKit.Run(new[] { "../_database/school-setup.sql" }, () => new MainForm(), args, () =>
    {
        MainForm form = (MainForm)Kit.Form;
        NumericUpDown to = Kit.Find<NumericUpDown>("nudTo");
        void Run(string amount, int target)
        {
            to.Value = target;
            Kit.Set("txtAmount", amount);
            Kit.Click("btnTransfer");
            Kit.Print($"{amount} to {target}", $"{Kit.Text("lblStatus")} Balances: {DbKit.Rows("SELECT Balance FROM dbo.Account ORDER BY AccountId")}");
        }
        Run("200", 2);
        Run("900", 2);
        Run("0", 2);
        Run("10", 7);
    });
}
