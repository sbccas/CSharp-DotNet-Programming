using System;

class Program
{
    static void Main(string[] args)
    {
        int value = 300;
        if (value >= byte.MinValue && value <= byte.MaxValue)
        {
            Console.WriteLine(value + " fits in byte");
        }
        else if (value >= short.MinValue && value <= short.MaxValue)
        {
            Console.WriteLine(value + " needs short");
        }
        else
        {
            Console.WriteLine(value + " needs int");
        }
        Console.WriteLine("Use int for ordinary whole numbers");
    }
}
