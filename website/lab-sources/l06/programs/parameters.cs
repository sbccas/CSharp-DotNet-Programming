using System;

class Program
{
    static int BillAmount(int quantity, int price, int discount)
    {
        int amount = quantity * price - discount;
        return amount;
    }

    static void Main(string[] args)
    {
        int qty = 3;
        int bill = BillAmount(qty, 40, 10);
        Console.WriteLine("Quantity: " + qty);
        Console.WriteLine("Bill: " + bill);
    }
}
