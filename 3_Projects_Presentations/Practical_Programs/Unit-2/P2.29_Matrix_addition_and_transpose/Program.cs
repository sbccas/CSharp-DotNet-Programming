using System;

class Program
{
    static void Print(string title, int[,] m)
    {
        Console.WriteLine(title);
        for (int r = 0; r < m.GetLength(0); r++)
        {
            for (int c = 0; c < m.GetLength(1); c++)
            {
                Console.Write("{0,4}", m[r, c]);
            }
            Console.WriteLine();
        }
    }

    static int[,] Add(int[,] a, int[,] b)
    {
        int[,] sum = new int[a.GetLength(0), a.GetLength(1)];
        for (int r = 0; r < a.GetLength(0); r++)
        {
            for (int c = 0; c < a.GetLength(1); c++)
            {
                sum[r, c] = a[r, c] + b[r, c];
            }
        }
        return sum;
    }

    static int[,] Transpose(int[,] m)
    {
        int[,] t = new int[m.GetLength(1), m.GetLength(0)];
        for (int r = 0; r < m.GetLength(0); r++)
        {
            for (int c = 0; c < m.GetLength(1); c++)
            {
                t[c, r] = m[r, c];
            }
        }
        return t;
    }

    static void Main(string[] args)
    {
        int[,] a = { { 1, 2, 3 }, { 4, 5, 6 } };
        int[,] b = { { 10, 20, 30 }, { 40, 50, 60 } };

        Print("A", a);
        Print("B", b);
        int[,] sum = Add(a, b);
        Print("A + B", sum);
        Print("Transpose of A + B", Transpose(sum));
    }
}
