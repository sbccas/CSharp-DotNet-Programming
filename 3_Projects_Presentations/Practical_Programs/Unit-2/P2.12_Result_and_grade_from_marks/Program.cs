using System;

class Program
{
    static void Main(string[] args)
    {
        Console.Write("Marks out of 100: ");
        if (!int.TryParse(Console.ReadLine(), out int marks) || marks < 0 || marks > 100)
        {
            Console.WriteLine("Marks must be a whole number from 0 to 100.");
            return;
        }

        char grade;
        if (marks >= 75)
        {
            grade = 'A';
        }
        else if (marks >= 60)
        {
            grade = 'B';
        }
        else if (marks >= 50)
        {
            grade = 'C';
        }
        else if (marks >= 40)
        {
            grade = 'D';
        }
        else
        {
            grade = 'F';
        }

        string result = grade == 'F' ? "Fail" : "Pass";
        Console.WriteLine("Grade: " + grade + " (" + result + ")");
    }
}
