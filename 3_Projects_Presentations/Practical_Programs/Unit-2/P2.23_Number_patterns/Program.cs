using System;

class Program
{
    static void Main(string[] args)
    {
        Console.Write("Rows (1 to 9): ");
        if (!int.TryParse(Console.ReadLine(), out int rows) || rows < 1 || rows > 9)
        {
            Console.WriteLine("Please enter a whole number from 1 to 9.");
            return;
        }

        Console.WriteLine("Counting rows");
        for (int r = 1; r <= rows; r++)
        {
            for (int c = 1; c <= r; c++)
            {
                Console.Write(c + " ");
            }
            Console.WriteLine();
        }

        Console.WriteLine("Floyd's triangle");
        int counter = 1;
        for (int r = 1; r <= rows; r++)
        {
            for (int c = 1; c <= r; c++)
            {
                Console.Write("{0,3}", counter);
                counter++;
            }
            Console.WriteLine();
        }

        Console.WriteLine("Palindromic pyramid");
        for (int r = 1; r <= rows; r++)
        {
            Console.Write(new string(' ', rows - r));
            for (int c = 1; c <= r; c++)
            {
                Console.Write(c);
            }
            for (int c = r - 1; c >= 1; c--)
            {
                Console.Write(c);
            }
            Console.WriteLine();
        }
    }
}
