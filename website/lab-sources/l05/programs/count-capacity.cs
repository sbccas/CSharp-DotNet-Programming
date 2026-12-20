using System;
using System.Collections.Generic;

class Program
{
    static void Main(string[] args)
    {
        int items = 5;
        List<int> list = new List<int>();
        Console.WriteLine("Count " + list.Count + ", Capacity " + list.Capacity);
        for (int i = 1; i <= items; i++)
        {
            list.Add(i * 10);
            Console.WriteLine("Count " + list.Count + ", Capacity " + list.Capacity);
        }
        list.TrimExcess();
        Console.WriteLine("After TrimExcess: Capacity " + list.Capacity);
        list.Clear();
        Console.WriteLine("After Clear: Count " + list.Count + ", Capacity " + list.Capacity);
    }
}
