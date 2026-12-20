using System;

class Program
{
    static void Main(string[] args)
    {
        Console.Write("n (1 to 25): ");
        if (!int.TryParse(Console.ReadLine(), out int n) || n < 1 || n > 25)
        {
            Console.WriteLine("Please enter a whole number from 1 to 25.");
            return;
        }

        int small = 1;
        int i = 1;
        try
        {
            for (i = 1; i <= n; i++)
            {
                small = checked(small * i);
            }
            Console.WriteLine("int:  " + n + "! = " + small);
        }
        catch (OverflowException)
        {
            Console.WriteLine("int:  " + i + "! does not fit; the last correct value is " + (i - 1) + "! = " + small);
        }

        long large = 1;
        try
        {
            for (i = 1; i <= n; i++)
            {
                large = checked(large * i);
            }
            Console.WriteLine("long: " + n + "! = " + large);
        }
        catch (OverflowException)
        {
            Console.WriteLine("long: " + i + "! does not fit; the last correct value is " + (i - 1) + "! = " + large);
        }
    }
}
