using System;

class Program
{
    static void Main(string[] args)
    {
        int limit = 3;
        int count = 1;
        do
        {
            Console.WriteLine("Attempt " + count);
            count++;
        }
        while (count <= limit);
        Console.WriteLine("Attempts made: " + (count - 1));
    }
}
