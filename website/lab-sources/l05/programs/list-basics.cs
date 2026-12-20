using System;
using System.Collections.Generic;

class Program
{
    static void Main(string[] args)
    {
        int removeValue = 20;
        List<int> marks = new List<int>();
        marks.Add(10);
        marks.Add(20);
        marks.Add(40);
        marks.Insert(2, 30);
        marks[0] = 15;
        bool removed = marks.Remove(removeValue);
        Console.WriteLine("Removed " + removeValue + ": " + removed);
        marks.RemoveAt(0);
        Console.WriteLine("Count: " + marks.Count);
        foreach (int mark in marks)
        {
            Console.Write(mark + " ");
        }
        Console.WriteLine();
    }
}
