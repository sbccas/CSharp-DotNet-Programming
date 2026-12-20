using System;

class Program
{
    static void Main(string[] args)
    {
        int[] marks = new int[5];
        for (int i = 0; i < marks.Length; i++)
        {
            Console.Write("Marks of student " + (i + 1) + ": ");
            string? text = Console.ReadLine();
            if (text == null)
            {
                Console.WriteLine("No more input.");
                return;
            }
            if (!int.TryParse(text, out marks[i]) || marks[i] < 0 || marks[i] > 100)
            {
                Console.WriteLine("Enter a whole number from 0 to 100.");
                i--;   // ask for the same student again
            }
        }

        int total = 0;
        int highest = marks[0];
        int lowest = marks[0];
        foreach (int mark in marks)
        {
            total = total + mark;
            if (mark > highest) { highest = mark; }
            if (mark < lowest) { lowest = mark; }
        }
        double average = (double)total / marks.Length;

        int aboveAverage = 0;
        foreach (int mark in marks)
        {
            if (mark > average) { aboveAverage++; }
        }

        Console.WriteLine("Total:         " + total);
        Console.WriteLine("Average:       " + average.ToString("0.00"));
        Console.WriteLine("Highest:       " + highest);
        Console.WriteLine("Lowest:        " + lowest);
        Console.WriteLine("Above average: " + aboveAverage);
    }
}
