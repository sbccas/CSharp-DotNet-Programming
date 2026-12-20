// Automated runtime check of MainForm. It is not part of the student program.
using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using TextBoxDemo;

internal static class Harness
{
    [STAThread]
    private static int Main(string[] args) => Kit.Run(() => new MainForm(), args, () =>
    {
        TextBox age = Kit.Find<TextBox>("txtAge");
        Kit.Click("btnCheck");
        Kit.Print("Nothing typed", Kit.Text("lblResult"));
        Kit.Set("txtName", "Ravi Patel");
        Kit.Print("Counter", Kit.Text("lblCount"));
        Kit.Set("txtPass", "abc");
        Kit.Click("btnCheck");
        Kit.Print("Short password", Kit.Text("lblResult"));
        Kit.Set("txtPass", "secret1");
        Kit.Type(age, "1x9");
        Kit.Print("Age box after typing 1x9", age.Text);
        Kit.Click("btnCheck");
        Kit.Print("Valid input", Kit.Text("lblResult"));
        age.Text = "ab";
        Kit.Click("btnCheck");
        Kit.Print("Text set by code bypasses KeyPress", Kit.Text("lblResult"));
    });
}
