using System;
using System.Collections.Generic;

class Program
{
    static void Main(string[] args)
    {
        int people = 3;
        Queue<string> counter = new Queue<string>();
        for (int i = 1; i <= people; i++)
        {
            counter.Enqueue("Token " + i);
        }
        string next = counter.Peek();
        Console.WriteLine("Next: " + next);
        while (counter.Count > 0)
        {
            string token = counter.Dequeue();
            Console.WriteLine("Serving " + token);
        }
        Console.WriteLine("Waiting: " + counter.Count);
    }
}
