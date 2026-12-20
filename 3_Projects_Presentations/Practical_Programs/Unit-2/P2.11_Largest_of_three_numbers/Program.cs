using System;

class Program
{
    static void Main(string[] args)
    {
        Console.Write("a = ");
        bool ok1 = int.TryParse(Console.ReadLine(), out int a);
        Console.Write("b = ");
        bool ok2 = int.TryParse(Console.ReadLine(), out int b);
        Console.Write("c = ");
        bool ok3 = int.TryParse(Console.ReadLine(), out int c);
        if (!ok1 || !ok2 || !ok3)
        {
            Console.WriteLine("Please enter three whole numbers.");
            return;
        }

        int nested;
        if (a >= b)
        {
            if (a >= c) { nested = a; } else { nested = c; }
        }
        else
        {
            if (b >= c) { nested = b; } else { nested = c; }
        }
        Console.WriteLine("Largest (nested if):   " + nested);

        int largest = a;
        if (b > largest) { largest = b; }
        if (c > largest) { largest = c; }
        Console.WriteLine("Largest (step by step): " + largest);
    }
}
