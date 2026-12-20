using System;
using System.Collections.Generic;

class Program
{
    static void Main(string[] args)
    {
        Dictionary<string, string> book = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        book.Add("Office", "101");
        book.Add("Library", "114");
        book.Add("Computer Lab", "120");

        string[] searches = { "library", "Canteen" };
        foreach (string name in searches)
        {
            if (book.TryGetValue(name, out string? extension))
            {
                Console.WriteLine(name + ": " + extension);
            }
            else
            {
                Console.WriteLine(name + ": not in the phone book");
            }
        }

        book["Library"] = "115";
        bool added = book.TryAdd("OFFICE", "999");
        Console.WriteLine("Second entry for Office added: " + added);
        Console.WriteLine("Computer Lab removed: " + book.Remove("Computer Lab"));

        List<string> names = new List<string>(book.Keys);
        names.Sort(StringComparer.OrdinalIgnoreCase);
        foreach (string name in names)
        {
            Console.WriteLine(name + " " + book[name]);
        }
    }
}
