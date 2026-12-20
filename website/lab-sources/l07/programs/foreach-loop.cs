using System;

class Program
{
    static void Main(string[] args)
    {
        int[] marks = { 45, 78, 62, 90 };
        int total = 0;
        foreach (int m in marks)
        {
            total += m;
            Console.WriteLine("Added " + m + ", total = " + total);
        }
        Console.WriteLine("Average = " + (total / marks.Length));
    }
}
