using System;

enum MemberType
{
    Student,
    Staff,
    Guest
}

class Program
{
    const decimal FeePerDay = 2.50m;
    const int FreeDays = 3;
    static readonly int OpeningYear;

    static Program()
    {
        OpeningYear = int.Parse("1998");   // a value that is calculated at run time
    }

    static decimal LateFee(MemberType member, int daysLate)
    {
        int chargedDays = Math.Max(0, daysLate - FreeDays);
        return member switch
        {
            MemberType.Staff => 0m,
            MemberType.Guest => chargedDays * FeePerDay * 2,
            _ => chargedDays * FeePerDay
        };
    }

    static void Main(string[] args)
    {
        Console.WriteLine("Library, open since " + OpeningYear);
        Console.WriteLine("Free days: " + FreeDays + ", fee per day: " + FeePerDay);
        foreach (MemberType member in Enum.GetValues<MemberType>())
        {
            Console.WriteLine("{0,-8} 2 days late: {1,5:0.00}   10 days late: {2,5:0.00}", member, LateFee(member, 2), LateFee(member, 10));
        }
        // FeePerDay = 3;      would not compile: a constant cannot be assigned
        // OpeningYear = 2000; would not compile outside the static constructor
    }
}
