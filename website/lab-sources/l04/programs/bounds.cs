using System;

class Program
{
    static void Main(string[] args)
    {
        int count = 4;
        int[] marks = { 60, 75, 90 };
        for (int i = 0; i < count; i++)
        {
            Console.WriteLine("marks[" + i + "] = " + marks[i]);
        }
        Console.WriteLine("All marks printed");
    }
}
