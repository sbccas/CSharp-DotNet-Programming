using System;

class Program
{
    static void Main(string[] args)
    {
        int target = 42;
        int[] numbers = { 17, 8, 42, 23, 4 };
        int position = -1;
        for (int i = 0; i < numbers.Length; i++)
        {
            if (numbers[i] == target)
            {
                position = i;
                break;
            }
        }
        if (position == -1)
        {
            Console.WriteLine(target + " was not found");
        }
        else
        {
            Console.WriteLine(target + " found at index " + position);
        }
    }
}
