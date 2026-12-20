using System;

class Program
{
    static void Main(string[] args)
    {
        Console.Write("How many numbers (1 to 90)? ");
        if (!int.TryParse(Console.ReadLine(), out int n) || n < 1 || n > 90)
        {
            Console.WriteLine("Please enter a whole number from 1 to 90.");
            return;
        }

        long current = 0;
        long next = 1;
        for (int i = 1; i <= n; i++)
        {
            Console.Write(current + " ");
            long sum = current + next;
            current = next;
            next = sum;
        }
        Console.WriteLine();
    }
}
