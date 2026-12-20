using System;

class Program
{
    static int? SecondLargest(int[] data)
    {
        int? largest = null;
        int? second = null;
        foreach (int value in data)
        {
            if (largest == null || value > largest)
            {
                second = largest;
                largest = value;
            }
            else if (value != largest && (second == null || value > second))
            {
                second = value;
            }
        }
        return second;
    }

    static void Show(int[] data)
    {
        int? second = SecondLargest(data);
        string text = second.HasValue ? second.Value.ToString() : "does not exist";
        Console.WriteLine(string.Join(" ", data) + " -> second largest: " + text);
    }

    static void Main(string[] args)
    {
        Show(new int[] { 45, 91, 67, 91, 88 });
        Show(new int[] { -5, -2, -9 });
        Show(new int[] { 7, 7, 7 });

        int[] numbers = { 1, 2, 3, 4, 5 };
        int left = 0;
        int right = numbers.Length - 1;
        while (left < right)
        {
            int temp = numbers[left];
            numbers[left] = numbers[right];
            numbers[right] = temp;
            left++;
            right--;
        }
        Console.WriteLine("Reversed: " + string.Join(" ", numbers));
    }
}
