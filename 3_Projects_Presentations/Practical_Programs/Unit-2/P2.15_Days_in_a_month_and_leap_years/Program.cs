using System;

class Program
{
    static bool IsLeapYear(int year)
    {
        return (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
    }

    static void Main(string[] args)
    {
        Console.Write("Month (1 to 12): ");
        bool monthOk = int.TryParse(Console.ReadLine(), out int month) && month >= 1 && month <= 12;
        Console.Write("Year: ");
        bool yearOk = int.TryParse(Console.ReadLine(), out int year) && year >= 1 && year <= 9999;
        if (!monthOk || !yearOk)
        {
            Console.WriteLine("Enter a month from 1 to 12 and a year from 1 to 9999.");
            return;
        }

        int days;
        switch (month)
        {
            case 4:
            case 6:
            case 9:
            case 11:
                days = 30;
                break;
            case 2:
                days = IsLeapYear(year) ? 29 : 28;
                break;
            default:
                days = 31;
                break;
        }

        Console.WriteLine("Days: " + days);
    }
}
