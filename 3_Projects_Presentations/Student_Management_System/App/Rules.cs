using System.Globalization;

namespace StudentManagement
{
    /// <summary>Input rules and grading. No database or screen code, so the rules are easy to read and test.</summary>
    internal static class Rules
    {
        public const decimal MaxInternal = 30;
        public const decimal MaxExternal = 70;

        /// <summary>Grade bands of this EXAMPLE project. They are not university rules.</summary>
        public static string Grade(decimal total) => total switch
        {
            >= 75 => "Distinction",
            >= 60 => "First class",
            >= 50 => "Second class",
            >= 40 => "Pass",
            _ => "Fail"
        };

        public static bool TryMarks(string text, decimal maximum, out decimal marks) =>
            decimal.TryParse(text, NumberStyles.Number, CultureInfo.CurrentCulture, out marks)
            && marks >= 0 && marks <= maximum && decimal.Round(marks, 2) == marks;

        public static bool IsEmail(string text)
        {
            if (text.Length == 0)
            {
                return true; // optional
            }

            int at = text.IndexOf('@');
            return at > 0 && at == text.LastIndexOf('@') && text.IndexOf('.', at) > at + 1
                && !text.EndsWith('.') && !text.Contains(' ');
        }

        /// <summary>One CSV field. A leading = + - or @ is preceded by a quote mark so a spreadsheet keeps it as text.</summary>
        public static string Csv(object? value)
        {
            string text = value switch
            {
                null or DBNull => "",
                IFormattable number => number.ToString(null, CultureInfo.InvariantCulture),
                _ => value.ToString() ?? ""
            };
            if (value is string && text.Length > 0 && "=+-@".IndexOf(text[0]) >= 0)
            {
                text = "'" + text;
            }

            return "\"" + text.Replace("\"", "\"\"") + "\"";
        }
    }
}
