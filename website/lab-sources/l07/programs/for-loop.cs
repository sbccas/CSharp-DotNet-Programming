using System;

class Program
{
    static void Main(string[] args)
    {
        int n = 4;
        int sum = 0;
        for (int i = 1; i <= n; i++)
        {
            sum += i;
            Console.WriteLine("i = " + i + ", sum = " + sum);
        }
        Console.WriteLine("Final sum = " + sum);
    }
}
