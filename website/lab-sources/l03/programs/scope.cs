using System;

class Program
{
    static void Main(string[] args)
    {
        int limit = 2;
        int total = 0;
        for (int i = 1; i <= limit; i++)
        {
            int square = i * i;
            total = total + square;
        }
        if (total > 4)
        {
            string message = "More than 4";
            Console.WriteLine(message);
        }
        Console.WriteLine("total = " + total);
    }
}
