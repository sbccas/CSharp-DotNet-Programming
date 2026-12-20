using System;

class Program
{
    static int Move(int discs, char source, char target, char spare)
    {
        if (discs == 0)
        {
            return 0;
        }
        int moves = Move(discs - 1, source, spare, target);
        Console.WriteLine("Disc " + discs + ": " + source + " -> " + target);
        moves++;
        moves += Move(discs - 1, spare, target, source);
        return moves;
    }

    static void Main(string[] args)
    {
        Console.Write("Discs (1 to 6): ");
        if (!int.TryParse(Console.ReadLine(), out int discs) || discs < 1 || discs > 6)
        {
            Console.WriteLine("Please enter a whole number from 1 to 6.");
            return;
        }
        int moves = Move(discs, 'A', 'C', 'B');
        Console.WriteLine("Moves: " + moves);
    }
}
