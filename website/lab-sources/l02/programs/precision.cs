using System;

class Program
{
    static void Main(string[] args)
    {
        int times = 3;
        float single = 0;
        double binary = 0;
        decimal exact = 0;
        for (int i = 1; i <= times; i++)
        {
            single = single + 0.1f;
            binary = binary + 0.1;
            exact = exact + 0.1m;
        }
        double expected = times / 10.0;
        Console.WriteLine("double: " + binary + ", equal: " + (binary == expected));
        Console.WriteLine("decimal: " + exact + ", equal: " + (exact == times / 10m));
        Console.WriteLine("float: " + single);
    }
}
