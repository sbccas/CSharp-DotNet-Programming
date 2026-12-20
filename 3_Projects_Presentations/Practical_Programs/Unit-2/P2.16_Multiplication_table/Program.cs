using System;

class Program
{
    static void Main(string[] args)
    {
        Console.Write("Table of: ");
        if (!int.TryParse(Console.ReadLine(), out int number) || number < -1000 || number > 1000)
        {
            Console.WriteLine("Please enter a whole number from -1000 to 1000.");
            return;
        }

        for (int i = 1; i <= 10; i++)
        {
            Console.WriteLine("{0,4} x {1,2} = {2,6}", number, i, number * i);
        }
    }
}
