using System;

class Program
{
    static void Main(string[] args)
    {
        Console.Write("Marks in percent: ");
        bool marksOk = double.TryParse(Console.ReadLine(), out double marks) && marks >= 0 && marks <= 100;
        Console.Write("Attendance in percent: ");
        bool attendanceOk = double.TryParse(Console.ReadLine(), out double attendance) && attendance >= 0 && attendance <= 100;
        Console.Write("State-level sports award (yes/no): ");
        bool sportsAward = (Console.ReadLine() ?? "").Trim().ToLower() == "yes";

        if (!marksOk || !attendanceOk)
        {
            Console.WriteLine("Marks and attendance must be from 0 to 100.");
            return;
        }

        bool byStudy = marks >= 75 && attendance >= 80;
        bool bySports = sportsAward && marks >= 60;

        if (byStudy || bySports)
        {
            Console.WriteLine("Eligible (" + (byStudy ? "marks and attendance" : "sports award") + ")");
        }
        else
        {
            Console.WriteLine("Not eligible");
        }
    }
}
