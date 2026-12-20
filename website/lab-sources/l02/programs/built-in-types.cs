using System;

class Program
{
    static void Main(string[] args)
    {
        int age = 19;
        byte level = 4;
        long population = 1450000000000;
        double average = 72.5;
        decimal fee = 1250.75m;
        char grade = 'A';
        bool passed = true;
        string name = "Asha";
        Console.WriteLine("int: " + sizeof(int) + " bytes, max " + int.MaxValue);
        Console.WriteLine("byte: " + sizeof(byte) + " byte, max " + byte.MaxValue);
        Console.WriteLine("long: " + sizeof(long) + " bytes, max " + long.MaxValue);
        Console.WriteLine("double: " + sizeof(double) + " bytes");
        Console.WriteLine("decimal: " + sizeof(decimal) + " bytes");
        Console.WriteLine("char: " + sizeof(char) + " bytes, bool: " + sizeof(bool) + " byte");
        Console.WriteLine(name + ", " + age + ", level " + level + ", grade " + grade + ", passed " + passed);
        Console.WriteLine("Average " + average + ", fee " + fee + ", population " + population);
    }
}
