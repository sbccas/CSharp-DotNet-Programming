using System;

class Program
{
    static void AddBonusByValue(int marks, int bonus)
    {
        marks = marks + bonus;
        Console.WriteLine("  inside AddBonusByValue: " + marks);
    }

    static void AddBonusByRef(ref int marks, int bonus)
    {
        marks = marks + bonus;
        Console.WriteLine("  inside AddBonusByRef:   " + marks);
    }

    static void Analyse(int[] data, out int min, out int max)
    {
        min = data[0];
        max = data[0];
        foreach (int value in data)
        {
            if (value < min) { min = value; }
            if (value > max) { max = value; }
        }
    }

    static double Area(in double length, in double width)
    {
        return length * width;      // length = 5; would not compile here
    }

    static void Main(string[] args)
    {
        int marks = 60;
        AddBonusByValue(marks, 5);
        Console.WriteLine("after AddBonusByValue:    " + marks);
        AddBonusByRef(ref marks, 5);
        Console.WriteLine("after AddBonusByRef:      " + marks);

        Analyse(new int[] { 45, 91, 12, 67 }, out int lowest, out int highest);
        Console.WriteLine("Lowest " + lowest + ", highest " + highest);

        double length = 12.5;
        Console.WriteLine("Area " + Area(length, 4));
    }
}
