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
        int create = 0;
        Student student = null;
        if (create == 1)
        {
            student = new Student();
            student.Name = "Asha";
            student.Marks = 60;
        }
        Console.WriteLine("student is null: " + (student == null));
        try
        {
            Console.WriteLine("Name: " + student.Name);
        }
        catch (NullReferenceException)
        {
            Console.WriteLine("There is no object to read from");
        }
        string safe = student?.Name ?? "unknown";
        Console.WriteLine("Safe name: " + safe);
    }
}
