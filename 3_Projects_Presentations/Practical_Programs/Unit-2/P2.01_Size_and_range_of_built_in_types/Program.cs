using System;

class Program
{
    static void Main(string[] args)
    {
        Console.WriteLine("{0,-8}{1,5}  {2} to {3}", "Type", "Bytes", "Minimum", "Maximum");
        Console.WriteLine("{0,-8}{1,5}  {2} to {3}", "byte", sizeof(byte), byte.MinValue, byte.MaxValue);
        Console.WriteLine("{0,-8}{1,5}  {2} to {3}", "short", sizeof(short), short.MinValue, short.MaxValue);
        Console.WriteLine("{0,-8}{1,5}  {2} to {3}", "int", sizeof(int), int.MinValue, int.MaxValue);
        Console.WriteLine("{0,-8}{1,5}  {2} to {3}", "long", sizeof(long), long.MinValue, long.MaxValue);
        Console.WriteLine("{0,-8}{1,5}  {2} to {3}", "float", sizeof(float), float.MinValue, float.MaxValue);
        Console.WriteLine("{0,-8}{1,5}  {2} to {3}", "double", sizeof(double), double.MinValue, double.MaxValue);
        Console.WriteLine("{0,-8}{1,5}  {2} to {3}", "decimal", sizeof(decimal), decimal.MinValue, decimal.MaxValue);
        Console.WriteLine("{0,-8}{1,5}", "char", sizeof(char));
        Console.WriteLine("{0,-8}{1,5}", "bool", sizeof(bool));
    }
}
