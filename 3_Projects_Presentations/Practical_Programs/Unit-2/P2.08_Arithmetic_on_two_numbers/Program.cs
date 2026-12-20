using System;

class Program
{
    static void Main(string[] args)
    {
        Console.Write("First number:  ");
        bool ok1 = int.TryParse(Console.ReadLine(), out int a);
        Console.Write("Second number: ");
        bool ok2 = int.TryParse(Console.ReadLine(), out int b);
        if (!ok1 || !ok2 || a < -10000 || a > 10000 || b < -10000 || b > 10000)
        {
            Console.WriteLine("Please enter whole numbers from -10000 to 10000.");
            return;
        }

        Console.WriteLine("Sum:        " + (a + b));
        Console.WriteLine("Difference: " + (a - b));
        Console.WriteLine("Product:    " + (a * b));
        if (b == 0)
        {
            Console.WriteLine("Division by zero is not possible.");
        }
        else
        {
            Console.WriteLine("Quotient:   " + (a / b));
            Console.WriteLine("Remainder:  " + (a % b));
            Console.WriteLine("Exact:      " + ((double)a / b).ToString("0.###"));
        }
    }
}
