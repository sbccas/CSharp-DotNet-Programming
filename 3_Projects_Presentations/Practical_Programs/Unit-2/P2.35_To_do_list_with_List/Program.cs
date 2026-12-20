using System;
using System.Collections.Generic;

class Program
{
    static void Main(string[] args)
    {
        List<string> tasks = new List<string>();
        bool running = true;

        while (running)
        {
            Console.Write("A add, R remove, S show, X exit: ");
            string choice = (Console.ReadLine() ?? "X").Trim().ToUpper();
            switch (choice)
            {
                case "A":
                    Console.Write("Task: ");
                    string task = (Console.ReadLine() ?? "").Trim();
                    if (task != "")
                    {
                        tasks.Add(task);
                    }
                    break;

                case "R":
                    Console.Write("Number of the task: ");
                    if (int.TryParse(Console.ReadLine(), out int number) && number >= 1 && number <= tasks.Count)
                    {
                        Console.WriteLine("Removed: " + tasks[number - 1]);
                        tasks.RemoveAt(number - 1);
                    }
                    else
                    {
                        Console.WriteLine("There is no task with this number.");
                    }
                    break;

                case "S":
                    Console.WriteLine("Tasks: " + tasks.Count);
                    for (int i = 0; i < tasks.Count; i++)
                    {
                        Console.WriteLine("  " + (i + 1) + ". " + tasks[i]);
                    }
                    break;

                case "X":
                    running = false;
                    break;

                default:
                    Console.WriteLine("Unknown choice.");
                    break;
            }
        }
    }
}
