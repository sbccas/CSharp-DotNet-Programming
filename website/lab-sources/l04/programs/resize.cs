using System;

class Program
{
    static void Main(string[] args)
    {
        int newSize = 5;
        int[] first = { 10, 20, 30 };
        int[] second = first;
        second[0] = 99;
        Console.WriteLine("first[0] = " + first[0]);
        Array.Resize(ref first, newSize);
        first[1] = 77;
        Console.WriteLine("first: " + string.Join(" ", first));
        Console.WriteLine("second: " + string.Join(" ", second));
    }
}
