using System;

class Program
{
    static int Factorial(int n)
    {
        if (n == 0)
        {
            return 1;                       // base case
        }
        return n * Factorial(n - 1);        // recursive case
    }

    static long Power(int x, int n)
    {
        return n == 0 ? 1 : x * Power(x, n - 1);
    }

    static int DigitSum(int n)
    {
        return n < 10 ? n : n % 10 + DigitSum(n / 10);
    }

    static void Main(string[] args)
    {
        Console.Write("n (0 to 12): ");
        if (!int.TryParse(Console.ReadLine(), out int n) || n < 0 || n > 12)
        {
            Console.WriteLine("Please enter a whole number from 0 to 12.");
            return;
        }

        int factorial = Factorial(n);
        Console.WriteLine(n + "! = " + factorial);
        Console.WriteLine("3 to the power " + n + " = " + Power(3, n));
        Console.WriteLine("Sum of the digits of " + factorial + " = " + DigitSum(factorial));
    }
}
