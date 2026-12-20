using System;

class Program
{
    static void Main(string[] args)
    {
        int size = 4;
        int[] marks = new int[size];
        marks[0] = 72;
        marks[size - 1] = 90;
        int[] ages = { 19, 20, 21 };
        string[] names = new string[2];
        names[0] = "Asha";
        Console.WriteLine("marks has " + marks.Length + " elements");
        Console.WriteLine("ages[0] = " + ages[0]);
        Console.WriteLine("names[1] is null: " + (names[1] == null));
    }
}
