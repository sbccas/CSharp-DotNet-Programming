using System;

class Program
{
    static void Main(string[] args)
    {
        Console.Write("Enter a positive whole number: ");
        if (!int.TryParse(Console.ReadLine(), out int number) || number <= 0)
        {
            Console.WriteLine("The number must be a whole number above 0.");
            return;
        }

        int rest = number;
        int sum = 0;
        long reversed = 0;
        while (rest > 0)
        {
            int digit = rest % 10;
            sum = sum + digit;
            reversed = reversed * 10 + digit;
            rest = rest / 10;
        }

        Console.WriteLine("Sum of digits: " + sum);
        Console.WriteLine("Reversed:      " + reversed);
        Console.WriteLine(reversed == number ? "Palindrome" : "Not a palindrome");
    }
}
