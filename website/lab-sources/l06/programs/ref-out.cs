using System;

class Program
{
    static void AddBonus(ref int marks)
    {
        marks = marks + 5;
    }

    static void Divide(int a, int b, out int quotient, out int remainder)
    {
        quotient = a / b;
        remainder = a % b;
    }

    static void Main(string[] args)
    {
        int score = 60;
        AddBonus(ref score);
        Console.WriteLine("Score: " + score);

        int total = 17;
        int groups = 5;
        int q;
        int r;
        Divide(total, groups, out q, out r);
        Console.WriteLine(total + " / " + groups + " = " + q + " remainder " + r);
    }
}
