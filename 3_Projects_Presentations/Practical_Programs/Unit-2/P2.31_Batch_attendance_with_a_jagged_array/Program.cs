using System;

class Program
{
    static void Main(string[] args)
    {
        int[][] batches =
        {
            new int[] { 28, 25, 30, 22 },
            new int[] { 30, 29 },
            new int[] { 18, 24, 27, 26, 20 }
        };

        int bestBatch = 0;
        double bestAverage = -1;
        for (int b = 0; b < batches.Length; b++)
        {
            int total = 0;
            Console.Write("Batch " + (b + 1) + ":");
            for (int s = 0; s < batches[b].Length; s++)
            {
                Console.Write(" " + batches[b][s]);
                total += batches[b][s];
            }
            double average = (double)total / batches[b].Length;
            Console.WriteLine("  average " + average.ToString("0.00"));

            if (average > bestAverage)
            {
                bestAverage = average;
                bestBatch = b + 1;
            }
        }
        Console.WriteLine("Best attendance: batch " + bestBatch);
    }
}
