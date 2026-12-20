using System;

class Program
{
    static int Square(int x)
    {
        return x * x;
    }

    static int SumOfSquares(int a, int b)
    {
        int first = Square(a);
        int second = Square(b);
        return first + second;
    }

    static void Main(string[] args)
    {
        int a = 3;
        int b = 4;
        int answer = SumOfSquares(a, b);
        Console.WriteLine("Sum of squares = " + answer);
    }
}
