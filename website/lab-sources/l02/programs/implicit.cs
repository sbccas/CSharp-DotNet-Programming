using System;

class Program
{
    static void Main(string[] args)
    {
        int count = 25;
        long bigCount = count;
        double exact = count;
        decimal money = count;
        char letter = 'A';
        int code = letter;
        double half = count / 2.0;
        Console.WriteLine("long: " + bigCount);
        Console.WriteLine("double: " + exact + ", decimal: " + money);
        Console.WriteLine("Code of A: " + code);
        Console.WriteLine("count / 2.0 = " + half);
    }
}
