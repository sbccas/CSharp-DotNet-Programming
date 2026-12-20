using System;

class Program
{
    static void Main(string[] args)
    {
        const decimal Rate1 = 3.50m;
        const decimal Rate2 = 5.00m;
        const decimal Rate3 = 7.25m;
        const decimal FixedCharge = 60m;

        Console.Write("Units used: ");
        if (!int.TryParse(Console.ReadLine(), out int units) || units < 0)
        {
            Console.WriteLine("Units must be a whole number that is not negative.");
            return;
        }

        decimal energyCharge;
        if (units <= 100)
        {
            energyCharge = units * Rate1;
        }
        else if (units <= 300)
        {
            energyCharge = 100 * Rate1 + (units - 100) * Rate2;
        }
        else
        {
            energyCharge = 100 * Rate1 + 200 * Rate2 + (units - 300) * Rate3;
        }

        Console.WriteLine("Energy charge: Rs. " + energyCharge.ToString("0.00"));
        Console.WriteLine("Fixed charge:  Rs. " + FixedCharge.ToString("0.00"));
        Console.WriteLine("Total bill:    Rs. " + (energyCharge + FixedCharge).ToString("0.00"));
    }
}
