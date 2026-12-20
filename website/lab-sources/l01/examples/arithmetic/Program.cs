using System;

class Program
{
    static void Main(string[] args)
    {
        int price = 250;
        int quantity = 3;
        int total = price * quantity;
        int discount = total / 10;
        int payable = total - discount;
        Console.WriteLine("Total: " + total);
        Console.WriteLine("Payable after 10% discount: " + payable);
    }
}
