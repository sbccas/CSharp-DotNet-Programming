using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace ResizableFeedbackFormWithAnchors
{
    public class MainForm : Form
    {
        private readonly TextBox txtName = new TextBox { Name = "txtName", Location = new Point(12, 12), Width = 260, Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right };
        private readonly TextBox txtComment = new TextBox { Name = "txtComment", Location = new Point(12, 44), Size = new Size(260, 90), Multiline = true, Anchor = AnchorStyles.Top | AnchorStyles.Bottom | AnchorStyles.Left | AnchorStyles.Right };
        private readonly Label lblStatus = new Label { Name = "lblStatus", Location = new Point(12, 146), AutoSize = true, Anchor = AnchorStyles.Bottom | AnchorStyles.Left };

        public MainForm()
        {
            Text = "Feedback";
            ClientSize = new Size(284, 204);
            Button btnSend = new Button { Name = "btnSend", Text = "Send", Location = new Point(116, 170), Anchor = AnchorStyles.Bottom | AnchorStyles.Right };
            Button btnCancel = new Button { Name = "btnCancel", Text = "Cancel", Location = new Point(197, 170), Anchor = AnchorStyles.Bottom | AnchorStyles.Right };
            btnSend.Click += (sender, e) => lblStatus.Text = txtName.TextLength == 0 || txtComment.TextLength == 0 ? "Fill in both boxes." : "Thank you.";
            btnCancel.Click += (sender, e) =>
            {
                txtName.Clear();
                txtComment.Clear();
                lblStatus.Text = "";
            };
            Controls.AddRange(new Control[] { txtName, txtComment, lblStatus, btnSend, btnCancel });
            MinimumSize = Size;
        }
    }
}
