using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace FlowLayoutPanelDemo
{
    public class MainForm : Form
    {
        private readonly FlowLayoutPanel flow = new FlowLayoutPanel { Name = "flow", Dock = DockStyle.Fill, AutoScroll = true };
        private readonly Label lblPicked = new Label { Name = "lblPicked", Dock = DockStyle.Bottom, Height = 24, Text = "Seats picked: 0" };
        private readonly CheckBox chkDown = new CheckBox { Name = "chkDown", Dock = DockStyle.Bottom, Text = "Fill top to bottom" };
        private readonly List<Button> seats = new List<Button>();
        private int picked;

        public MainForm()
        {
            Text = "FlowLayoutPanel demo";
            ClientSize = new Size(360, 200);
            for (int number = 1; number <= 12; number++)
            {
                Button seat = new Button { Name = "seat" + number, Text = "Seat " + number, Width = 72 };
                seat.Click += Seat_Click;
                seats.Add(seat);
                flow.Controls.Add(seat);
            }

            chkDown.CheckedChanged += (sender, e) => flow.FlowDirection = chkDown.Checked ? FlowDirection.TopDown : FlowDirection.LeftToRight;
            Controls.Add(flow);
            Controls.Add(lblPicked);
            Controls.Add(chkDown);
        }

        private void Seat_Click(object? sender, EventArgs e)
        {
            Button seat = (Button)sender!;
            seat.Enabled = false;
            picked++;
            lblPicked.Text = $"Seats picked: {picked} (last: {seat.Text})";
        }
    }
}
