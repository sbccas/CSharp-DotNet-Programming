using System;

class Program
{
    static void Main(string[] args)
    {
        int marks = 72;
        if (marks >= 75)
        {
            Console.WriteLine("Distinction");
        }
        else if (marks >= 60)
        {
            Console.WriteLine("First class");
        }
        else if (marks >= 40)
        {
            Console.WriteLine("Pass");
        }
        else
        {
            Console.WriteLine("Fail");
        }
        Console.WriteLine("Result declared");
    }
}
