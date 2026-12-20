using System;

class Program
{
    static void Main(string[] args)
    {
        int first = 34;
        int[] values = { first, 12, 56, 7, 25 };
        Console.WriteLine("Before: " + string.Join(" ", values));
        Array.Sort(values);
        Console.WriteLine("Sorted: " + string.Join(" ", values));
        Array.Reverse(values);
        Console.WriteLine("Reversed: " + string.Join(" ", values));
        Console.WriteLine("Index of 12: " + Array.IndexOf(values, 12));
    }
}
