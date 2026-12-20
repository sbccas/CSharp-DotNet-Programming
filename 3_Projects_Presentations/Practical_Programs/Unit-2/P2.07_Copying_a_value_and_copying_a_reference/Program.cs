using System;

class Program
{
    static void Main(string[] args)
    {
        int a = 10;
        int b = a;
        b = 99;
        Console.WriteLine("a = " + a + ", b = " + b);

        int[] marks = { 50, 60, 70 };
        int[] shared = marks;
        shared[0] = 0;
        Console.WriteLine("marks after changing shared: " + string.Join(" ", marks));
        Console.WriteLine("Same array? " + (marks == shared));

        int[] copy = (int[])marks.Clone();
        copy[1] = 100;
        Console.WriteLine("marks after changing copy:   " + string.Join(" ", marks));
        Console.WriteLine("copy:                        " + string.Join(" ", copy));
        Console.WriteLine("Same array? " + (marks == copy));
    }
}
