using System;

class Program
{
    static void Main(string[] args)
    {
        int written = 0;
        int? marks = null;
        if (written == 1)
        {
            marks = 64;
        }
        Console.WriteLine("HasValue: " + marks.HasValue);
        int shown = marks ?? 0;
        Console.WriteLine("Shown: " + shown);
        int? bonus = marks + 5;
        Console.WriteLine("Bonus is null: " + (bonus == null));
        int finalMarks = marks.GetValueOrDefault(35);
        Console.WriteLine("Final: " + finalMarks);
    }
}
