using System;

class Program
{
    static void Main(string[] args)
    {
        int?[] marks = { 72, null, 65, 0, null, 88 };
        int total = 0;
        int present = 0;
        int absent = 0;

        for (int i = 0; i < marks.Length; i++)
        {
            int? mark = marks[i];
            if (mark.HasValue)
            {
                total = total + mark.Value;
                present++;
                Console.WriteLine("Roll no. " + (i + 1) + ": " + mark.Value);
            }
            else
            {
                absent++;
                Console.WriteLine("Roll no. " + (i + 1) + ": absent");
            }
        }

        Console.WriteLine("Present: " + present + ", absent: " + absent);
        if (present > 0)
        {
            double average = (double)total / present;
            Console.WriteLine("Average of present students: " + average.ToString("0.00"));
        }
    }
}
