using System;
using College.Library;   // namespace from the class library

namespace CollegeApp
{
    class Program
    {
        static void Main(string[] args)
        {
            Student student = new Student("Asha", new int[] { 78, 66, 84 });
            GradeCalculator calculator = new GradeCalculator();

            double average = calculator.Average(student);
            Console.WriteLine("Student: " + student.Name);
            Console.WriteLine("Average: " + average.ToString("0.00"));
            Console.WriteLine("Grade: " + calculator.Grade(average));

            // The Student type comes from a different assembly.
            Console.WriteLine("Student class is in assembly: " + typeof(Student).Assembly.GetName().Name);
        }
    }
}
