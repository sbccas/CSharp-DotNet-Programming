using System;
using System.Drawing;
using System.Windows.Forms;

namespace SeatBooking
{
    public class SeatForm : Form
    {
        private const int Rows = 3;
        private const int Columns = 4;
        private const int Price = 50;

        private readonly Button[,] _seats = new Button[Rows, Columns];
        private readonly bool[,] _booked = new bool[Rows, Columns];
        private readonly Label _summary = new Label();

        public SeatForm()
        {
            Text = "Seat booking";
            ClientSize = new Size(360, 240);

            for (int r = 0; r < Rows; r++)
            {
                for (int c = 0; c < Columns; c++)
                {
                    Button seat = new Button();
                    seat.Name = SeatName(r, c);
                    seat.Text = seat.Name;
                    seat.Tag = new Point(c, r);
                    seat.SetBounds(15 + c * 84, 15 + r * 62, 78, 56);
                    seat.Click += Seat_Click;
                    _seats[r, c] = seat;
                    Controls.Add(seat);
                }
            }

            _summary.Name = "lblSummary";
            _summary.SetBounds(15, 205, 330, 25);
            Controls.Add(_summary);
            UpdateSummary();
        }

        private static string SeatName(int row, int column)
        {
            return (char)('A' + row) + (column + 1).ToString();
        }

        private void Seat_Click(object? sender, EventArgs e)
        {
            if (sender is not Button seat || seat.Tag is not Point position)
            {
                return;
            }

            int r = position.Y;
            int c = position.X;
            _booked[r, c] = !_booked[r, c];
            seat.Text = _booked[r, c] ? seat.Name + "\nbooked" : seat.Name;
            seat.BackColor = _booked[r, c] ? Color.Khaki : SystemColors.Control;
            UpdateSummary();
        }

        private void UpdateSummary()
        {
            int count = 0;
            foreach (bool booked in _booked)
            {
                if (booked) { count++; }
            }
            _summary.Text = "Booked: " + count + ", amount: Rs. " + count * Price;
        }
    }
}
