using System;
using System.Collections.Generic;

class Program
{
    static void Main(string[] args)
    {
        int start = 0;
        Stack<int> plates = new Stack<int>();
        if (start > 0)
        {
            plates.Push(start);
        }
        int top;
        if (plates.TryPop(out top))
        {
            Console.WriteLine("TryPop gave " + top);
        }
        else
        {
            Console.WriteLine("TryPop: the stack is empty");
        }
        Queue<int> jobs = new Queue<int>();
        try
        {
            int job = jobs.Dequeue();
            Console.WriteLine("Job " + job);
        }
        catch (InvalidOperationException)
        {
            Console.WriteLine("Dequeue failed: the queue is empty");
        }
        Console.WriteLine("Next plate: " + plates.Pop());
    }
}
