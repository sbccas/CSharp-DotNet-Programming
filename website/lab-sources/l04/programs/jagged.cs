using System;

class Program
{
    static void Main(string[] args)
    {
        int students = 3;
        int[][] batches = new int[3][];
        batches[0] = new int[] { 70, 80 };
        batches[1] = new int[students];
        batches[2] = new int[] { 90 };
        batches[1][0] = 65;
        for (int b = 0; b < batches.Length; b++)
        {
            Console.Write("Batch " + (b + 1) + ":");
            for (int s = 0; s < batches[b].Length; s++)
            {
                Console.Write(" " + batches[b][s]);
            }
            Console.WriteLine();
        }
    }
}
