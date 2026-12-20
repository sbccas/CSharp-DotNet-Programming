using System;

struct Point
{
    public int X;
    public int Y;
}

class Program
{
    static void Main(string[] args)
    {
        int a = 10;
        int b = a;
        b = b + 1;
        Console.WriteLine("a = " + a + ", b = " + b);
        Point p = new Point();
        p.X = 3;
        p.Y = 4;
        Point q = p;
        q.X = 99;
        Console.WriteLine("p.X = " + p.X + ", q.X = " + q.X);
    }
}
