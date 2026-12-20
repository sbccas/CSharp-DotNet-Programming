using System;

class Program
{
    static int Factorial(int n)
    {
        if (n <= 1)
        {
            return 1;
        }
        return n * Factorial(n - 1);
    }

    static void Main(string[] args)
    {
        int n = 4;
        int result = Factorial(n);
        Console.WriteLine(n + "! = " + result);
    }
}
