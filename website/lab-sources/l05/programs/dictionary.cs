using System;
using System.Collections.Generic;

class Program
{
    static void Main(string[] args)
    {
        int newMarks = 65;
        Dictionary<string, int> marks = new Dictionary<string, int>();
        marks.Add("Asha", 72);
        marks.Add("Ravi", 58);
        marks["Meena"] = 81;
        marks["Ravi"] = newMarks;
        Console.WriteLine("Ravi: " + marks["Ravi"]);
        Console.WriteLine("Count: " + marks.Count);
        Console.WriteLine("Has Kiran: " + marks.ContainsKey("Kiran"));
        int total = 0;
        foreach (int mark in marks.Values)
        {
            total = total + mark;
        }
        Console.WriteLine("Total: " + total);
        bool removed = marks.Remove("Asha");
        Console.WriteLine("Removed Asha: " + removed);
    }
}
