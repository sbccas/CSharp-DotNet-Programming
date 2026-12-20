using System;

class Program
{
    static void Main(string[] args)
    {
        int first = 34;
        int[] values = { first, 12, 56, 7 };
        for (int i = 0; i < values.Length - 1; i++)
        {
            int smallest = i;
            for (int j = i + 1; j < values.Length; j++)
            {
                if (values[j] < values[smallest])
                {
                    smallest = j;
                }
            }
            int temp = values[i];
            values[i] = values[smallest];
            values[smallest] = temp;
        }
        Console.WriteLine(string.Join(" ", values));
    }
}
