using System;

class Program
{
    static void Main(string[] args)
    {
        int index = 2;
        int[] prices = { 10, 25, 40, 15, 30 };
        int old = prices[index];
        prices[index] = old + 5;
        prices[0] = prices[prices.Length - 1];
        Console.WriteLine("Old value: " + old);
        Console.WriteLine("New value: " + prices[index]);
        Console.WriteLine("First element: " + prices[0]);
    }
}
