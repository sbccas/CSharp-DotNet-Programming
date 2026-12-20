using System;

class Student
{
    public string Name;
    public int Marks;
}

class Program
{
    static void Main(string[] args)
    {
        int newMarks = 88;
        Student first = new Student();
        first.Name = "Asha";
        first.Marks = 60;
        Student second = first;
        second.Marks = newMarks;
        Console.WriteLine("first.Marks = " + first.Marks);
        Console.WriteLine("Same object: " + (first == second));
        second = new Student();
        second.Name = "Asha";
        second.Marks = newMarks;
        Console.WriteLine("Same object: " + (first == second));
    }
}
