using System;

class Program
{
    static void Main(string[] args)
    {
        Console.Write("Rows (1 to 20): ");
        if (!int.TryParse(Console.ReadLine(), out int rows) || rows < 1 || rows > 20)
        {
            Console.WriteLine("Please enter a whole number from 1 to 20.");
            return;
        }

        Console.WriteLine("Triangle");
        for (int r = 1; r <= rows; r++)
        {
            for (int star = 1; star <= r; star++)
            {
                Console.Write("*");
            }
            Console.WriteLine();
        }

        Console.WriteLine("Inverted triangle");
        for (int r = rows; r >= 1; r--)
        {
            for (int star = 1; star <= r; star++)
            {
                Console.Write("*");
            }
            Console.WriteLine();
        }

        Console.WriteLine("Pyramid");
        for (int r = 1; r <= rows; r++)
        {
            for (int space = 1; space <= rows - r; space++)
            {
                Console.Write(" ");
            }
            for (int star = 1; star <= 2 * r - 1; star++)
            {
                Console.Write("*");
            }
            Console.WriteLine();
        }
    }
}
