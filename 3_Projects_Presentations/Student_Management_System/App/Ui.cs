using Microsoft.Data.SqlClient;

namespace StudentManagement
{
    /// <summary>Small helpers that keep the pages short and alike.</summary>
    internal static class Ui
    {
        /// <summary>Runs a database action and turns a failure into a message for the status bar.</summary>
        public static bool Try(Action<string> report, Action action)
        {
            try
            {
                action();
                return true;
            }
            catch (SqlException ex)
            {
                report(Friendly(ex));
            }
            catch (InvalidOperationException ex)
            {
                report(ex.Message);
            }

            return false;
        }

        public static string Friendly(SqlException ex) => ex.Number switch
        {
            >= 50000 => ex.Message,
            2627 or 2601 => "That roll number, course code or enrolment already exists.",
            547 => "Other records still use this one, or a value breaks a database rule.",
            208 or 2812 => "The database is not set up. Run the scripts in the database folder.",
            4060 => "The database was not found. Run 01-create-database.sql.",
            -2 => "The database took too long to answer.",
            _ => $"Database error {ex.Number}. Check the connection."
        };

        public static DataGridView Grid(string name) => new DataGridView
        {
            Name = name,
            Dock = DockStyle.Fill,
            ReadOnly = true,
            AllowUserToAddRows = false,
            AllowUserToDeleteRows = false,
            MultiSelect = false,
            SelectionMode = DataGridViewSelectionMode.FullRowSelect,
            AutoSizeColumnsMode = DataGridViewAutoSizeColumnsMode.Fill,
            RowHeadersVisible = false,
            BackgroundColor = SystemColors.Window
        };

        public static void Hide(DataGridView grid, string column)
        {
            if (grid.Columns[column] is DataGridViewColumn found)
            {
                found.Visible = false;
            }
        }

        public static Button Button(string name, string text, Action click)
        {
            Button button = new Button { Name = name, Text = text, AutoSize = true, Margin = new Padding(0, 4, 6, 0) };
            button.Click += (sender, e) => click();
            return button;
        }

        /// <summary>A column of captions and inputs, docked at the right side of a page.</summary>
        public static TableLayoutPanel Fields(string name)
        {
            TableLayoutPanel panel = new TableLayoutPanel
            {
                Name = name,
                Dock = DockStyle.Right,
                Width = 290,
                ColumnCount = 2,
                Padding = new Padding(8),
                AutoScroll = true
            };
            panel.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute, 90));
            panel.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100));
            return panel;
        }

        public static void Row(TableLayoutPanel panel, string caption, Control input)
        {
            int row = panel.RowCount++;
            panel.RowStyles.Add(new RowStyle(SizeType.AutoSize));
            panel.Controls.Add(new Label { Text = caption, AutoSize = true, Anchor = AnchorStyles.Left }, 0, row);
            input.Anchor = AnchorStyles.Left | AnchorStyles.Right;
            panel.Controls.Add(input, 1, row);
        }

        public static void Wide(TableLayoutPanel panel, Control control)
        {
            int row = panel.RowCount++;
            panel.RowStyles.Add(new RowStyle(SizeType.AutoSize));
            panel.Controls.Add(control, 0, row);
            panel.SetColumnSpan(control, 2);
        }

        public static FlowLayoutPanel Bar(string name, params Control[] controls)
        {
            FlowLayoutPanel bar = new FlowLayoutPanel { Name = name, AutoSize = true, Dock = DockStyle.Top, Padding = new Padding(6) };
            bar.Controls.AddRange(controls);
            return bar;
        }
    }
}
