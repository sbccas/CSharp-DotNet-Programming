using System;

class Program
{
    static int Square(int number)
    {
        int result = number * number;
        return result;
    }

    static void Main(string[] args)
    {
        int side = 4;
        int area = Square(side);
        Console.WriteLine("Area = " + area);
    }
}
