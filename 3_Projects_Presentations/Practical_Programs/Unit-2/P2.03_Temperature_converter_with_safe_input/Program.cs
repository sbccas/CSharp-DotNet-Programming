using System;

class Program
{
    static void Main(string[] args)
    {
        const double AbsoluteZero = -273.15;

        Console.Write("Temperature in Celsius: ");
        if (!double.TryParse(Console.ReadLine(), out double celsius))
        {
            Console.WriteLine("That is not a number.");
            return;
        }
        if (celsius < AbsoluteZero)
        {
            Console.WriteLine("No temperature can be below " + AbsoluteZero + " degrees Celsius.");
            return;
        }

        double fahrenheit = celsius * 9 / 5 + 32;
        double kelvin = celsius - AbsoluteZero;

        Console.WriteLine("Fahrenheit: " + fahrenheit.ToString("0.00"));
        Console.WriteLine("Kelvin:     " + kelvin.ToString("0.00"));
    }
}
