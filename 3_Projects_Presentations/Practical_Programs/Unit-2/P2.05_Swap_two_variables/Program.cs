using System;

class Program
{
    static void Main(string[] args)
    {
        Console.Write("Enter two whole numbers with a space between them: ");
        string[] parts = (Console.ReadLine() ?? "").Split(' ');
        if (parts.Length != 2 || !int.TryParse(parts[0], out int first) || !int.TryParse(parts[1], out int second))
        {
            Console.WriteLine("Please enter exactly two whole numbers.");
            return;
        }

        Console.WriteLine("Before:           first = " + first + ", second = " + second);

        int temp = first;
        first = second;
        second = temp;
        Console.WriteLine("After the swap:   first = " + first + ", second = " + second);

        (first, second) = (second, first);
        Console.WriteLine("Swapped back:     first = " + first + ", second = " + second);
    }
}
