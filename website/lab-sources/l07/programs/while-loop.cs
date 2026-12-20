using System;

class Program
{
    static void Main(string[] args)
    {
        int number = 4725;
        int digitSum = 0;
        while (number > 0)
        {
            int digit = number % 10;
            digitSum += digit;
            number = number / 10;
        }
        Console.WriteLine("Sum of digits = " + digitSum);
    }
}
