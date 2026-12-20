using System;

class Program
{
    static void AddBonus(int marks)
    {
        marks = marks + 5;
        Console.WriteLine("Inside AddBonus: " + marks);
    }

    static void Main(string[] args)
    {
        int score = 60;
        AddBonus(score);
        Console.WriteLine("After the call: " + score);
    }
}
