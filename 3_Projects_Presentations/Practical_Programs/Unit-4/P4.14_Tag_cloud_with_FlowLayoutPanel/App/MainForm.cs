using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace TagCloudWithFlowLayoutPanel
{
    public class MainForm : Form
    {
        private readonly TextBox txtWord = new TextBox { Name = "txtWord", Location = new Point(12, 12), Width = 180 };
        private readonly FlowLayoutPanel flow = new FlowLayoutPanel { Name = "flow", Location = new Point(12, 44), Size = new Size(260, 80), BorderStyle = BorderStyle.FixedSingle, AutoScroll = true };
        private readonly Label lblCount = new Label { Name = "lblCount", Location = new Point(12, 132), AutoSize = true, Text = "0 words" };

        public MainForm()
        {
            Text = "Tag cloud";
            ClientSize = new Size(284, 158);
            Button btnAdd = new Button { Name = "btnAdd", Text = "Add", Location = new Point(197, 11) };
            btnAdd.Click += (sender, e) => AddWord(txtWord.Text.Trim().ToLower());
            AcceptButton = btnAdd;
            Controls.AddRange(new Control[] { txtWord, btnAdd, flow, lblCount });
        }

        private void AddWord(string word)
        {
            if (word.Length == 0 || flow.Controls.ContainsKey("tag_" + word))
            {
                return;
            }

            Button tag = new Button { Name = "tag_" + word, Text = word, AutoSize = true };
            tag.Click += (sender, e) =>
            {
                flow.Controls.Remove(tag);
                tag.Dispose();
                ShowCount();
            };
            flow.Controls.Add(tag);
            txtWord.Clear();
            ShowCount();
        }

        private void ShowCount() => lblCount.Text = $"{flow.Controls.Count} words";
    }
}
