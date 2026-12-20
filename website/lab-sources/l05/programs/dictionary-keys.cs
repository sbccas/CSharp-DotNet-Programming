using System;
using System.Collections.Generic;

class Program
{
    static void Main(string[] args)
    {
        int rollNo = 3;
        Dictionary<int, string> students = new Dictionary<int, string>();
        students.Add(1, "Asha");
        students.Add(2, "Ravi");
        try
        {
            students.Add(rollNo, "Meena");
            Console.WriteLine("Added roll number " + rollNo);
        }
        catch (ArgumentException)
        {
            Console.WriteLine("Roll number " + rollNo + " already exists");
        }
        string name;
        if (students.TryGetValue(3, out name))
        {
            Console.WriteLine("Roll number 3: " + name);
        }
        else
        {
            Console.WriteLine("Roll number 3 is missing");
        }
        try
        {
            Console.WriteLine("Roll number 4: " + students[4]);
        }
        catch (KeyNotFoundException)
        {
            Console.WriteLine("students[4] failed: key not found");
        }
    }
}
