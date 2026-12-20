using System;

class Program
{
    static void BubbleSort(int[] data)
    {
        for (int pass = 1; pass < data.Length; pass++)
        {
            bool exchanged = false;
            for (int i = 0; i < data.Length - pass; i++)
            {
                if (data[i] > data[i + 1])
                {
                    int temp = data[i];
                    data[i] = data[i + 1];
                    data[i + 1] = temp;
                    exchanged = true;
                }
            }
            Console.WriteLine("After pass " + pass + ": " + string.Join(" ", data));
            if (!exchanged)
            {
                break;
            }
        }
    }

    static void Main(string[] args)
    {
        int[] marks = { 64, 34, 25, 12, 90, 91 };
        int[] copy = (int[])marks.Clone();

        Console.WriteLine("Original:     " + string.Join(" ", marks));
        BubbleSort(marks);

        Array.Sort(copy);
        Console.WriteLine("Array.Sort:   " + string.Join(" ", copy));

        bool same = true;
        for (int i = 0; i < marks.Length; i++)
        {
            if (marks[i] != copy[i]) { same = false; }
        }
        Console.WriteLine("Same result:  " + same);
    }
}
