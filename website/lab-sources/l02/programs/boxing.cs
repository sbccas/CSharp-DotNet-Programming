using System;

class Program
{
    static void Main(string[] args)
    {
        int marks = 75;
        object box = marks;
        marks = marks + 5;
        int unboxed = (int)box;
        Console.WriteLine("marks = " + marks + ", unboxed = " + unboxed);
        Console.WriteLine("Type in the box: " + box.GetType());
        try
        {
            long wide = (long)box;
            Console.WriteLine("wide = " + wide);
        }
        catch (InvalidCastException)
        {
            Console.WriteLine("The box holds an int, not a long");
        }
    }
}
