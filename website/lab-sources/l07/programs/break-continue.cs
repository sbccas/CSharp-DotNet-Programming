using System;

class Program
{
    static void Main(string[] args)
    {
        int stopAfter = 7;
        for (int i = 1; i <= 10; i++)
        {
            if (i % 3 == 0)
            {
                continue;
            }
            if (i > stopAfter)
            {
                break;
            }
            Console.Write(i + " ");
        }
        Console.WriteLine();
        Console.WriteLine("Loop finished");
    }
}
