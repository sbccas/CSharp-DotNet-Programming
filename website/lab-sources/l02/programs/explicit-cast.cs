using System;

class Program
{
    static void Main(string[] args)
    {
        int number = 300;
        double price = 99.99;
        int rupees = (int)price;
        int rounded = Convert.ToInt32(price);
        byte small = (byte)number;
        char letter = (char)66;
        Console.WriteLine("(int)99.99 = " + rupees);
        Console.WriteLine("Convert.ToInt32(99.99) = " + rounded);
        Console.WriteLine("(byte)" + number + " = " + small);
        Console.WriteLine("(char)66 = " + letter);
    }
}
