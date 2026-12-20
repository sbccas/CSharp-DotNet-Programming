using System;

class Student
{
    public string Name;
    public int Marks;
}

class Program
{
    static Student Create(int marks)
    {
        Student draft = new Student();
        draft.Name = "Draft";
        Student result = new Student();
        result.Name = "Asha";
        result.Marks = marks;
        return result;
    }

    static void Main(string[] args)
    {
        int marks = 72;
        Student kept = Create(marks);
        Console.WriteLine(kept.Name + ": " + kept.Marks);
        kept = null;
        Console.WriteLine("kept is null: " + (kept == null));
    }
}
