using System;

class Program
{
    static void Main(string[] args)
    {
        int corner = 6;
        int[,] table = { { 1, 2, 3 }, { 4, 5, corner } };
        Console.WriteLine("Rows: " + table.GetLength(0) + ", Columns: " + table.GetLength(1));
        for (int row = 0; row < table.GetLength(0); row++)
        {
            int rowTotal = 0;
            for (int col = 0; col < table.GetLength(1); col++)
            {
                rowTotal = rowTotal + table[row, col];
                Console.Write(table[row, col] + " ");
            }
            Console.WriteLine("= " + rowTotal);
        }
        Console.WriteLine("Elements: " + table.Length);
    }
}
