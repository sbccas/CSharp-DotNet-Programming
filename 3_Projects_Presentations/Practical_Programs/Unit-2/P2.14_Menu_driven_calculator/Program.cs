using System;

class Program
{
    static double ReadNumber(string prompt)
    {
        while (true)
        {
            Console.Write(prompt);
            string? text = Console.ReadLine();
            if (text == null)
            {
                return 0;
            }
            if (double.TryParse(text, out double number))
            {
                return number;
            }
            Console.WriteLine("Please enter a number.");
        }
    }

    static void Main(string[] args)
    {
        string choice;
        do
        {
            Console.WriteLine("1 Add  2 Subtract  3 Multiply  4 Divide  5 Exit");
            Console.Write("Your choice: ");
            choice = Console.ReadLine() ?? "5";

            if (choice == "1" || choice == "2" || choice == "3" || choice == "4")
            {
                double x = ReadNumber("First number: ");
                double y = ReadNumber("Second number: ");
                switch (choice)
                {
                    case "1":
                        Console.WriteLine("Result: " + (x + y));
                        break;
                    case "2":
                        Console.WriteLine("Result: " + (x - y));
                        break;
                    case "3":
                        Console.WriteLine("Result: " + (x * y));
                        break;
                    default:
                        Console.WriteLine(y == 0 ? "Cannot divide by zero." : "Result: " + (x / y));
                        break;
                }
            }
            else if (choice != "5")
            {
                Console.WriteLine("Choose a number from 1 to 5.");
            }
        } while (choice != "5");

        Console.WriteLine("Goodbye");
    }
}
