using System;

class Program
{
    static int[,]? Multiply(int[,] a, int[,] b)
    {
        if (a.GetLength(1) != b.GetLength(0))
        {
            return null;
        }
        int[,] product = new int[a.GetLength(0), b.GetLength(1)];
        for (int r = 0; r < a.GetLength(0); r++)
        {
            for (int c = 0; c < b.GetLength(1); c++)
            {
                int sum = 0;
                for (int k = 0; k < a.GetLength(1); k++)
                {
                    sum += a[r, k] * b[k, c];
                }
                product[r, c] = sum;
            }
        }
        return product;
    }

    static void Show(string title, int[,]? m)
    {
        Console.WriteLine(title);
        if (m == null)
        {
            Console.WriteLine("  not possible: the sizes do not fit");
            return;
        }
        for (int r = 0; r < m.GetLength(0); r++)
        {
            for (int c = 0; c < m.GetLength(1); c++)
            {
                Console.Write("{0,5}", m[r, c]);
            }
            Console.WriteLine();
        }
    }

    static void Main(string[] args)
    {
        int[,] a = { { 1, 2, 3 }, { 4, 5, 6 } };        // 2 x 3
        int[,] b = { { 7, 8 }, { 9, 10 }, { 11, 12 } }; // 3 x 2

        Show("A x B (2 x 2)", Multiply(a, b));
        Show("B x A (3 x 3)", Multiply(b, a));
        Show("A x A", Multiply(a, a));
    }
}
