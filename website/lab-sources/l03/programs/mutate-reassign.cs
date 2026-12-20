using System;

class Student
{
    public string Name;
    public int Marks;
}

class Program
{
    static void Update(Student s, int extra)
    {
        s.Marks = s.Marks + extra;
        s = new Student();
        s.Name = "Nobody";
        Console.WriteLine("Inside: " + s.Name);
    }

    static void Main(string[] args)
    {
        int bonus = 5;
        Student asha = new Student();
        asha.Name = "Asha";
        asha.Marks = 60;
        Update(asha, bonus);
        Console.WriteLine(asha.Name + ": " + asha.Marks);
    }
}
