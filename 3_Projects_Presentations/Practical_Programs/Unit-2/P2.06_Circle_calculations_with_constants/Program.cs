using System;

class Program
{
    static void Main(string[] args)
    {
        const double MaxRadius = 1000;

        Console.Write("Radius in metres: ");
        bool radiusOk = double.TryParse(Console.ReadLine(), out double radius);
        Console.Write("Fencing cost per metre: ");
        bool costOk = decimal.TryParse(Console.ReadLine(), out decimal costPerMetre);

        if (!radiusOk || !costOk || radius <= 0 || radius > MaxRadius || costPerMetre < 0)
        {
            Console.WriteLine("Enter a radius above 0 and up to " + MaxRadius + ", and a cost that is not negative.");
            return;
        }

        double area = Math.PI * radius * radius;
        double circumference = 2 * Math.PI * radius;
        decimal totalCost = (decimal)circumference * costPerMetre;

        Console.WriteLine("Area:          " + area.ToString("0.00") + " square metres");
        Console.WriteLine("Circumference: " + circumference.ToString("0.00") + " metres");
        Console.WriteLine("Fencing cost:  Rs. " + totalCost.ToString("0.00"));
    }
}
