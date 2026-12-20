using System;
using System.Collections.Generic;

class Program
{
    static void Main(string[] args)
    {
        int extra = 102;
        HashSet<int> rollNumbers = new HashSet<int>();
        rollNumbers.Add(101);
        rollNumbers.Add(102);
        bool added = rollNumbers.Add(extra);
        Console.WriteLine("Added " + extra + ": " + added);
        Console.WriteLine("Count: " + rollNumbers.Count);
        if (rollNumbers.Contains(103))
        {
            Console.WriteLine("103 is present");
        }
        else
        {
            Console.WriteLine("103 is absent");
        }
        rollNumbers.Remove(101);
        Console.WriteLine("Contains 101: " + rollNumbers.Contains(101));
    }
}
