using System;

class Program
{
    static void Main(string[] args)
    {
        int bonus = 5;
        int[] marks = { 40, 55, 70, 85 };
        int total = 0;
        for (int i = 0; i < marks.Length; i++)
        {
            marks[i] = marks[i] + bonus;
            total = total + marks[i];
        }
        Console.WriteLine("Total = " + total);
        foreach (int mark in marks)
        {
            Console.Write(mark + " ");
        }
        Console.WriteLine();
    }
}
