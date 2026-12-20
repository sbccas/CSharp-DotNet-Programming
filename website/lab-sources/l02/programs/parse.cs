using System;

class Program
{
    static void Main(string[] args)
    {
        int choice = 0;
        string[] samples = { "75", "abc", "", "3000000000", "7.5" };
        string text = samples[choice];
        int marks;
        if (int.TryParse(text, out marks))
        {
            Console.WriteLine("TryParse gave " + marks);
        }
        else
        {
            Console.WriteLine("TryParse failed, marks = " + marks);
        }
        try
        {
            int again = int.Parse(text);
            Console.WriteLine("Parse gave " + again);
        }
        catch (FormatException)
        {
            Console.WriteLine("Parse failed: not a whole number");
        }
        catch (OverflowException)
        {
            Console.WriteLine("Parse failed: outside the int range");
        }
    }
}
