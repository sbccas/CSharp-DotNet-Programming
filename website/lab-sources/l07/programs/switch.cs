using System;

class Program
{
    static void Main(string[] args)
    {
        int choice = 2;
        switch (choice)
        {
            case 1:
                Console.WriteLine("Tea");
                break;
            case 2:
                Console.WriteLine("Coffee");
                break;
            case 3:
            case 4:
                Console.WriteLine("Cold drink");
                break;
            default:
                Console.WriteLine("Invalid choice");
                break;
        }
        Console.WriteLine("Order complete");
    }
}
