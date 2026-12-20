using System;
using System.Collections.Generic;

class Program
{
    static void Show(string title, HashSet<int> set)
    {
        List<int> sorted = new List<int>(set);
        sorted.Sort();
        Console.WriteLine(title + string.Join(" ", sorted));
    }

    static void Main(string[] args)
    {
        int[] musicForms = { 101, 104, 107, 104, 110 };
        HashSet<int> music = new HashSet<int>();
        foreach (int roll in musicForms)
        {
            if (!music.Add(roll))
            {
                Console.WriteLine("Duplicate registration: " + roll);
            }
        }
        HashSet<int> sports = new HashSet<int> { 102, 104, 110, 115 };

        HashSet<int> both = new HashSet<int>(music);
        both.IntersectWith(sports);
        HashSet<int> any = new HashSet<int>(music);
        any.UnionWith(sports);
        HashSet<int> onlyMusic = new HashSet<int>(music);
        onlyMusic.ExceptWith(sports);

        Show("Both activities:  ", both);
        Show("At least one:     ", any);
        Show("Only music:       ", onlyMusic);
        Console.WriteLine("104 in sports:    " + sports.Contains(104));
    }
}
