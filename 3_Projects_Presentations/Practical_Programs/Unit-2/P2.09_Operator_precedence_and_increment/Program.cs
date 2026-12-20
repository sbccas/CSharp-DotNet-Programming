using System;

class Program
{
    static void Main(string[] args)
    {
        Console.WriteLine("2 + 3 * 4     = " + (2 + 3 * 4));
        Console.WriteLine("(2 + 3) * 4   = " + ((2 + 3) * 4));
        Console.WriteLine("20 / 4 * 5    = " + (20 / 4 * 5));
        Console.WriteLine("17 % 5 + 1    = " + (17 % 5 + 1));

        int x = 5;
        int old = x++;
        Console.WriteLine("old = x++ : old = " + old + ", x = " + x);
        int now = ++x;
        Console.WriteLine("now = ++x : now = " + now + ", x = " + x);

        int total = 10;
        total += 5;
        total *= 2;
        total %= 7;
        Console.WriteLine("total = " + total);

        bool passed = true;
        bool paidFees = false;
        bool hasConcession = false;
        Console.WriteLine("passed || paidFees && hasConcession   = " + (passed || paidFees && hasConcession));
        Console.WriteLine("(passed || paidFees) && hasConcession = " + ((passed || paidFees) && hasConcession));
    }
}
