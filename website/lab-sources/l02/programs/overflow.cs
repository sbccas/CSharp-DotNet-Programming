using System;

class Program
{
    static void Main(string[] args)
    {
        int add = 1;
        int big = int.MaxValue;
        int wrapped = unchecked(big + add);
        Console.WriteLine("unchecked: " + wrapped);
        long wide = (long)big + add;
        Console.WriteLine("long: " + wide);
        try
        {
            int safe = checked(big + add);
            Console.WriteLine("checked: " + safe);
        }
        catch (OverflowException)
        {
            Console.WriteLine("checked: OverflowException");
        }
    }
}
