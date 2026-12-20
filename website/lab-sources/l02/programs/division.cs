using System;

class Program
{
    static void Main(string[] args)
    {
        int total = 17;
        int parts = 5;
        int whole = total / parts;
        int left = total % parts;
        double wrong = total / parts;
        double right = (double)total / parts;
        Console.WriteLine("int / int = " + whole + ", remainder " + left);
        Console.WriteLine("double wrong = " + wrong);
        Console.WriteLine("right is larger: " + (right > wrong));
    }
}
