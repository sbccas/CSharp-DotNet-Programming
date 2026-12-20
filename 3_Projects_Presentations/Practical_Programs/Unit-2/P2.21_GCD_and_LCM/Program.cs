using System;

class Program
{
    static int Gcd(int a, int b)
    {
        while (b != 0)
        {
            int remainder = a % b;
            a = b;
            b = remainder;
        }
        return a;
    }

    static long Lcm(int a, int b)
    {
        return (long)(a / Gcd(a, b)) * b;
    }

    static void Main(string[] args)
    {
        Console.Write("First number:  ");
        bool ok1 = int.TryParse(Console.ReadLine(), out int x) && x > 0;
        Console.Write("Second number: ");
        bool ok2 = int.TryParse(Console.ReadLine(), out int y) && y > 0;
        if (!ok1 || !ok2)
        {
            Console.WriteLine("Please enter two whole numbers above 0.");
            return;
        }

        Console.WriteLine("GCD: " + Gcd(x, y));
        Console.WriteLine("LCM: " + Lcm(x, y));
    }
}
