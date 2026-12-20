using System;
using System.Collections;

class Program
{
    static void Main(string[] args)
    {
        int position = 1;
        ArrayList items = new ArrayList();
        items.Add(10);
        items.Add("twenty");
        items.Add(30);
        try
        {
            int number = (int)items[position];
            Console.WriteLine("Number: " + number);
        }
        catch (InvalidCastException)
        {
            Console.WriteLine("Element " + position + " is not an int");
        }
        Hashtable codes = new Hashtable();
        codes.Add("IT", 403);
        codes["CS"] = "four hundred";
        object found = codes["IT"];
        Console.WriteLine("IT: " + found);
        object missing = codes["ME"];
        Console.WriteLine("ME is null: " + (missing == null));
    }
}
