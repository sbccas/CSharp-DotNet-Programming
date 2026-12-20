using System;

class Program
{
    static int BinarySearch(int[] data, int target)
    {
        int low = 0;
        int high = data.Length - 1;
        while (low <= high)
        {
            int middle = low + (high - low) / 2;
            Console.WriteLine("  low = " + low + ", high = " + high + ", middle = " + middle + " (" + data[middle] + ")");
            if (data[middle] == target)
            {
                return middle;
            }
            if (data[middle] < target)
            {
                low = middle + 1;
            }
            else
            {
                high = middle - 1;
            }
        }
        return -1;
    }

    static void Main(string[] args)
    {
        int[] data = { 5, 12, 19, 23, 34, 47, 52, 61, 78, 90 };
        Console.WriteLine("Sorted data: " + string.Join(" ", data));
        Console.Write("Search for: ");
        if (!int.TryParse(Console.ReadLine(), out int target))
        {
            Console.WriteLine("Please enter a whole number.");
            return;
        }

        int index = BinarySearch(data, target);
        Console.WriteLine(index >= 0 ? "Found at index " + index : "Not found");
    }
}
