using System;

class Program
{
    static int LinearSearch(int[] data, int target, out int comparisons)
    {
        comparisons = 0;
        for (int i = 0; i < data.Length; i++)
        {
            comparisons++;
            if (data[i] == target)
            {
                return i;
            }
        }
        return -1;
    }

    static void Main(string[] args)
    {
        int[] rollNumbers = { 112, 105, 131, 118, 102, 127 };
        Console.WriteLine("Roll numbers: " + string.Join(" ", rollNumbers));
        Console.Write("Search for: ");
        if (!int.TryParse(Console.ReadLine(), out int target))
        {
            Console.WriteLine("Please enter a whole number.");
            return;
        }

        int index = LinearSearch(rollNumbers, target, out int comparisons);
        if (index >= 0)
        {
            Console.WriteLine("Found at index " + index);
        }
        else
        {
            Console.WriteLine("Not found");
        }
        Console.WriteLine("Comparisons: " + comparisons);
    }
}
