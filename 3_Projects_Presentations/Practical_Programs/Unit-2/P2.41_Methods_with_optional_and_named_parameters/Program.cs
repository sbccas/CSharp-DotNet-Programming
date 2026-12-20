using System;

class Program
{
    static decimal FeePerInstalment(decimal total, decimal discountPercent = 0, int instalments = 1)
    {
        decimal afterDiscount = total - total * discountPercent / 100;
        return Math.Round(afterDiscount / instalments, 2);
    }

    static void Line()
    {
        Line('-', 30);
    }

    static void Line(char symbol, int length)
    {
        Console.WriteLine(new string(symbol, length));
    }

    static void Main(string[] args)
    {
        Line('=', 30);
        Console.WriteLine("Full fee:         " + FeePerInstalment(12000).ToString("0.00"));
        Console.WriteLine("10% discount:     " + FeePerInstalment(12000, 10).ToString("0.00"));
        Console.WriteLine("10%, 3 parts:     " + FeePerInstalment(12000, 10, 3).ToString("0.00"));
        Line();
        Console.WriteLine("No discount, 4:   " + FeePerInstalment(12000, instalments: 4).ToString("0.00"));
        Console.WriteLine("All named:        " + FeePerInstalment(instalments: 2, total: 9000, discountPercent: 5).ToString("0.00"));
        Line('=', 30);
    }
}
