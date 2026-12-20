using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Windows.Forms;

namespace NotepadStyleTextEditor
{
    public class MainForm : Form
    {
        private const long MaxBytes = 1024 * 1024;
        private readonly TextBox txtText = new TextBox { Name = "txtText", Multiline = true, Dock = DockStyle.Fill, ScrollBars = ScrollBars.Both, WordWrap = false, AcceptsTab = true, MaxLength = 0, HideSelection = false };
        private readonly ToolStripStatusLabel lblMessage = new ToolStripStatusLabel { Name = "lblMessage", Text = "Ready", Spring = true, TextAlign = ContentAlignment.MiddleLeft };
        private readonly ToolStripStatusLabel lblCount = new ToolStripStatusLabel { Name = "lblCount" };
        private string? path;
        private bool modified;

        public MainForm()
        {
            Text = "Editor";
            ClientSize = new Size(520, 320);
            MenuStrip menu = new MenuStrip { Name = "menu" };
            ToolStrip tools = new ToolStrip { Name = "tools" };
            ToolStripMenuItem file = new ToolStripMenuItem("&File");
            ToolStripMenuItem edit = new ToolStripMenuItem("&Edit");
            ToolStripMenuItem format = new ToolStripMenuItem("F&ormat");
            menu.Items.AddRange(new ToolStripItem[] { file, edit, format });

            Command(file, tools, "New", "&New", Keys.Control | Keys.N, () => NewDocument());
            Command(file, tools, "Open", "&Open...", Keys.Control | Keys.O, () => OpenWithDialog());
            Command(file, tools, "Save", "&Save", Keys.Control | Keys.S, () => Save());
            Command(file, null, "SaveAs", "Save &As...", Keys.None, () => SaveAs());
            file.DropDownItems.Add(new ToolStripSeparator());
            Command(file, null, "Exit", "E&xit", Keys.None, Close);
            tools.Items.Add(new ToolStripSeparator());
            Command(edit, tools, "Cut", "Cu&t", Keys.Control | Keys.X, () => txtText.Cut());
            Command(edit, tools, "Copy", "&Copy", Keys.Control | Keys.C, () => txtText.Copy());
            Command(edit, tools, "Paste", "&Paste", Keys.Control | Keys.V, () => txtText.Paste());
            Command(format, null, "Font", "&Font...", Keys.None, () => ChooseFont());
            Command(format, null, "Colour", "Text &colour...", Keys.None, () => ChooseColour());

            StatusStrip status = new StatusStrip { Name = "status" };
            status.Items.AddRange(new ToolStripItem[] { lblMessage, lblCount });
            txtText.TextChanged += (sender, e) =>
            {
                modified = true;
                ShowState();
            };
            FormClosing += (sender, e) => e.Cancel = !ConfirmDiscard();
            Controls.Add(txtText);
            Controls.Add(tools);
            Controls.Add(menu);
            Controls.Add(status);
            MainMenuStrip = menu;
            ShowState();
        }

        private void Command(ToolStripMenuItem parent, ToolStrip? tools, string name, string caption, Keys keys, Action action)
        {
            ToolStripMenuItem item = new ToolStripMenuItem(caption) { Name = "mnu" + name, ShortcutKeys = keys };
            item.Click += (sender, e) => action();
            parent.DropDownItems.Add(item);
            if (tools != null)
            {
                ToolStripButton button = new ToolStripButton(name) { Name = "tsb" + name, DisplayStyle = ToolStripItemDisplayStyle.Text };
                button.Click += (sender, e) => action();
                tools.Items.Add(button);
            }
        }

        private void ShowState()
        {
            string name = path == null ? "Untitled" : Path.GetFileName(path);
            Text = $"{name}{(modified ? " *" : "")} - Editor";
            int lines = txtText.Text.Split('\n').Length;
            lblCount.Text = $"{txtText.TextLength} characters, {lines} {(lines == 1 ? "line" : "lines")}";
        }

        /// <summary>True when it is safe to discard the present text.</summary>
        private bool ConfirmDiscard()
        {
            if (!modified)
            {
                return true;
            }

            DialogResult answer = MessageBox.Show("Save the changes?", "Editor", MessageBoxButtons.YesNoCancel, MessageBoxIcon.Warning);
            return answer == DialogResult.No || (answer == DialogResult.Yes && Save());
        }

        private void NewDocument()
        {
            if (ConfirmDiscard())
            {
                SetDocument("", null, "New document");
            }
        }

        private void SetDocument(string text, string? newPath, string message)
        {
            txtText.Text = text;
            path = newPath;
            modified = false;
            lblMessage.Text = message;
            ShowState();
        }

        private void OpenWithDialog()
        {
            if (!ConfirmDiscard())
            {
                return;
            }

            using OpenFileDialog dialog = new OpenFileDialog { Filter = "Text files (*.txt)|*.txt|All files (*.*)|*.*" };
            if (dialog.ShowDialog(this) == DialogResult.OK)
            {
                LoadFile(dialog.FileName);
            }
        }

        internal bool LoadFile(string file)
        {
            try
            {
                if (new FileInfo(file).Length > MaxBytes)
                {
                    lblMessage.Text = "The file is larger than 1 MB.";
                    return false;
                }

                SetDocument(File.ReadAllText(file), file, "Opened");
                return true;
            }
            catch (Exception ex) when (ex is IOException || ex is UnauthorizedAccessException)
            {
                lblMessage.Text = "The file could not be opened.";
                return false;
            }
        }

        private bool Save() => path == null ? SaveAs() : SaveTo(path);

        private bool SaveAs()
        {
            using SaveFileDialog dialog = new SaveFileDialog { Filter = "Text files (*.txt)|*.txt", DefaultExt = "txt" };
            return dialog.ShowDialog(this) == DialogResult.OK && SaveTo(dialog.FileName);
        }

        internal bool SaveTo(string file)
        {
            try
            {
                File.WriteAllText(file, txtText.Text);
                path = file;
                modified = false;
                lblMessage.Text = "Saved";
                ShowState();
                return true;
            }
            catch (Exception ex) when (ex is IOException || ex is UnauthorizedAccessException)
            {
                lblMessage.Text = "The file could not be saved.";
                return false;
            }
        }

        private void ChooseFont()
        {
            using FontDialog dialog = new FontDialog { Font = txtText.Font };
            if (dialog.ShowDialog(this) == DialogResult.OK)
            {
                txtText.Font = dialog.Font;
            }
        }

        private void ChooseColour()
        {
            using ColorDialog dialog = new ColorDialog { Color = txtText.ForeColor };
            if (dialog.ShowDialog(this) == DialogResult.OK)
            {
                txtText.ForeColor = dialog.Color;
            }
        }
    }
}
