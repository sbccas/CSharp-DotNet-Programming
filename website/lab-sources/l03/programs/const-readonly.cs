using System;

class Course
{
    public readonly string Code;
    public int Seats;

    public Course(string code)
    {
        Code = code;
    }
}

class Program
{
    static void Main(string[] args)
    {
        const int MaxSeats = 60;
        int booked = 12;
        Course course = new Course("403");
        course.Seats = MaxSeats - booked;
        Console.WriteLine(course.Code + ": " + course.Seats + " seats left");
        course.Seats = course.Seats - 1;
        Console.WriteLine("After one more booking: " + course.Seats);
        course = new Course("402");
        Console.WriteLine("Now: " + course.Code);
    }
}
