using System;
using System.Collections.Generic;

class Program
{
    static void Main(string[] args)
    {
        Console.Write("Sentence: ");
        string sentence = (Console.ReadLine() ?? "").ToLower();
        char[] separators = { ' ', ',', '.', ';', ':', '!', '?' };
        string[] words = sentence.Split(separators, StringSplitOptions.RemoveEmptyEntries);
        if (words.Length == 0)
        {
            Console.WriteLine("The sentence has no words.");
            return;
        }

        Dictionary<string, int> counts = new Dictionary<string, int>();
        foreach (string word in words)
        {
            counts.TryGetValue(word, out int count);
            counts[word] = count + 1;
        }

        List<string> sorted = new List<string>(counts.Keys);
        sorted.Sort(StringComparer.Ordinal);
        foreach (string word in sorted)
        {
            Console.WriteLine(word + ": " + counts[word]);
        }
        Console.WriteLine("Words: " + words.Length + ", different words: " + counts.Count);
    }
}
