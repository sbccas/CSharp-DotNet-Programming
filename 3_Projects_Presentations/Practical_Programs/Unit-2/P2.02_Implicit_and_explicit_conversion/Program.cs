using System;

class Program
{
    static void Main(string[] args)
    {
        Console.Write("Enter a price: ");
        if (!double.TryParse(Console.ReadLine(), out double price) || price < 0 || price > 1000000)
        {
            Console.WriteLine("Please enter a number from 0 to 1000000.");
            return;
        }

        int wholeRupees = (int)price;          // explicit: the fraction is cut off
        double backToDouble = wholeRupees;     // implicit: always safe

        Console.WriteLine("Cast to int:        " + wholeRupees);
        Console.WriteLine("Back to double:     " + backToDouble.ToString("0.0"));
        Console.WriteLine("Convert.ToInt32:    " + Convert.ToInt32(price));
        Console.WriteLine("Round half away:    " + Math.Round(price, MidpointRounding.AwayFromZero));
    }
}
