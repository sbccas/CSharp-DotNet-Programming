using System;
using System.Collections.Generic;

class Program
{
    static void Main(string[] args)
    {
        int pages = 3;
        Stack<string> history = new Stack<string>();
        for (int i = 1; i <= pages; i++)
        {
            history.Push("Page " + i);
        }
        string current = history.Peek();
        Console.WriteLine("On top: " + current);
        while (history.Count > 0)
        {
            string page = history.Pop();
            Console.WriteLine("Back from " + page);
        }
        Console.WriteLine("Count: " + history.Count);
    }
}
