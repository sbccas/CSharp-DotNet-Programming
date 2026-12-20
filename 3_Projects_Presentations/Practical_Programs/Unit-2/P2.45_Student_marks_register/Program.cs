using System;
using System.Collections.Generic;

class Program
{
    const int PassMarks = 40;

    static int ReadInt(string prompt, int min, int max)
    {
        while (true)
        {
            Console.Write(prompt);
            string? text = Console.ReadLine();
            if (text == null)
            {
                return max;   // the input has ended
            }
            if (int.TryParse(text, out int number) && number >= min && number <= max)
            {
                return number;
            }
            Console.WriteLine("Enter a whole number from " + min + " to " + max + ".");
        }
    }

    static double Average(int[] marks)
    {
        int total = 0;
        foreach (int mark in marks)
        {
            total += mark;
        }
        return (double)total / marks.Length;
    }

    static bool HasPassed(int[] marks)
    {
        foreach (int mark in marks)
        {
            if (mark < PassMarks) { return false; }
        }
        return true;
    }

    static void AddStudent(Dictionary<int, int[]> register)
    {
        int rollNo = ReadInt("Roll number: ", 1, 999);
        if (register.ContainsKey(rollNo))
        {
            Console.WriteLine("This roll number is already registered.");
            return;
        }
        int[] marks = new int[3];
        for (int i = 0; i < marks.Length; i++)
        {
            marks[i] = ReadInt("Marks " + (i + 1) + ": ", 0, 100);
        }
        register.Add(rollNo, marks);
    }

    static void ShowStudent(Dictionary<int, int[]> register)
    {
        int rollNo = ReadInt("Roll number: ", 1, 999);
        if (register.TryGetValue(rollNo, out int[]? marks))
        {
            Console.WriteLine("Marks " + string.Join(", ", marks) + "; average " + Average(marks).ToString("0.00"));
        }
        else
        {
            Console.WriteLine("Not registered.");
        }
    }

    static void Report(Dictionary<int, int[]> register)
    {
        if (register.Count == 0)
        {
            Console.WriteLine("The register is empty.");
            return;
        }
        double sum = 0;
        double best = 0;
        int passed = 0;
        foreach (int[] marks in register.Values)
        {
            double average = Average(marks);
            sum += average;
            if (average > best) { best = average; }
            if (HasPassed(marks)) { passed++; }
        }
        Console.WriteLine("Students:      " + register.Count);
        Console.WriteLine("Class average: " + (sum / register.Count).ToString("0.00"));
        Console.WriteLine("Best average:  " + best.ToString("0.00"));
        Console.WriteLine("Passed:        " + passed);
    }

    static void Main(string[] args)
    {
        Dictionary<int, int[]> register = new Dictionary<int, int[]>();
        int choice;
        do
        {
            Console.WriteLine("1 Add student  2 Show student  3 Class report  4 Exit");
            choice = ReadInt("Choice: ", 1, 4);
            switch (choice)
            {
                case 1:
                    AddStudent(register);
                    break;
                case 2:
                    ShowStudent(register);
                    break;
                case 3:
                    Report(register);
                    break;
            }
        } while (choice != 4);
    }
}
