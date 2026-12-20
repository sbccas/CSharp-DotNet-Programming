using System;

class Program
{
    static bool IsPrime(int n)
    {
        if (n < 2)
        {
            return false;
        }
        for (int d = 2; d * d <= n; d++)
        {
            if (n % d == 0)
            {
                return false;
            }
        }
        return true;
    }

    static void Main(string[] args)
    {
        Console.Write("From: ");
        bool ok1 = int.TryParse(Console.ReadLine(), out int from);
        Console.Write("To:   ");
        bool ok2 = int.TryParse(Console.ReadLine(), out int to);
        if (!ok1 || !ok2 || from < 0 || to > 100000 || from > to)
        {
            Console.WriteLine("Enter two numbers from 0 to 100000, the smaller one first.");
            return;
        }

        int count = 0;
        for (int n = from; n <= to; n++)
        {
            if (IsPrime(n))
            {
                Console.Write(n + " ");
                count++;
            }
        }
        Console.WriteLine();
        Console.WriteLine("Prime numbers found: " + count);
    }
}
