// Instrumented mirror of the Lab L07 reference programs. Same statements, same order, plus calls that
// print verification events. Standard input: one run key per line, such as "for-loop?n=4" (from scenarios.json).
using System;
using System.Collections.Generic;

static class Trace
{
    public static void E(string s) => Console.WriteLine(s);
    public static int S(string name, int v) { E("SET " + name + "=" + v); return v; }
    public static bool C(string text, bool v) { E("COND " + text + " = " + v); return v; }
    public static void O(string text) => E("OUT " + text.Replace("\\", "\\\\").Replace("\n", "\\n"));
}

class Program
{
    static void IfElse(Dictionary<string, int> v)
    {
        int marks = Trace.S("Main.marks", v["marks"]);
        if (Trace.C("marks >= 75", marks >= 75))
        {
            Trace.O("Distinction\n");
        }
        else if (Trace.C("marks >= 60", marks >= 60))
        {
            Trace.O("First class\n");
        }
        else if (Trace.C("marks >= 40", marks >= 40))
        {
            Trace.O("Pass\n");
        }
        else
        {
            Trace.O("Fail\n");
        }
        Trace.O("Result declared\n");
        Trace.E("END marks=" + marks);
    }

    static void Switch(Dictionary<string, int> v)
    {
        int choice = Trace.S("Main.choice", v["choice"]);
        switch (choice)
        {
            case 1:
                Trace.E("CASE 1");
                Trace.O("Tea\n");
                Trace.E("BREAK");
                break;
            case 2:
                Trace.E("CASE 2");
                Trace.O("Coffee\n");
                Trace.E("BREAK");
                break;
            case 3:
            case 4:
                Trace.E("CASE " + choice);
                Trace.O("Cold drink\n");
                Trace.E("BREAK");
                break;
            default:
                Trace.E("CASE default");
                Trace.O("Invalid choice\n");
                Trace.E("BREAK");
                break;
        }
        Trace.O("Order complete\n");
        Trace.E("END choice=" + choice);
    }

    static void ForLoop(Dictionary<string, int> v)
    {
        int n = Trace.S("Main.n", v["n"]);
        int sum = Trace.S("Main.sum", 0);
        for (int i = Trace.S("Main.i", 1); Trace.C("i <= n", i <= n); i = Trace.S("Main.i", i + 1))
        {
            sum = Trace.S("Main.sum", sum + i);
            Trace.O("i = " + i + ", sum = " + sum + "\n");
        }
        Trace.O("Final sum = " + sum + "\n");
        Trace.E("END n=" + n + ", sum=" + sum);
    }

    static void WhileLoop(Dictionary<string, int> v)
    {
        int number = Trace.S("Main.number", v["number"]);
        int digitSum = Trace.S("Main.digitSum", 0);
        while (Trace.C("number > 0", number > 0))
        {
            int digit = Trace.S("Main.digit", number % 10);
            digitSum = Trace.S("Main.digitSum", digitSum + digit);
            number = Trace.S("Main.number", number / 10);
        }
        Trace.O("Sum of digits = " + digitSum + "\n");
        Trace.E("END number=" + number + ", digitSum=" + digitSum);
    }

    static void DoWhile(Dictionary<string, int> v)
    {
        int limit = Trace.S("Main.limit", v["limit"]);
        int count = Trace.S("Main.count", 1);
        do
        {
            Trace.O("Attempt " + count + "\n");
            count = Trace.S("Main.count", count + 1);
        }
        while (Trace.C("count <= limit", count <= limit));
        Trace.O("Attempts made: " + (count - 1) + "\n");
        Trace.E("END limit=" + limit + ", count=" + count);
    }

    static void ForeachLoop(Dictionary<string, int> v)
    {
        int[] marks = { 45, 78, 62, 90 };
        Trace.E("SET Main.marks={ " + string.Join(", ", marks) + " }");
        int total = Trace.S("Main.total", 0);
        foreach (int m in marks)
        {
            Trace.S("Main.m", m);
            total = Trace.S("Main.total", total + m);
            Trace.O("Added " + m + ", total = " + total + "\n");
        }
        Trace.E("NEXT done");
        Trace.O("Average = " + (total / marks.Length) + "\n");
        Trace.E("END marks={ " + string.Join(", ", marks) + " }, total=" + total);
    }

    static void NestedLoops(Dictionary<string, int> v)
    {
        int rows = Trace.S("Main.rows", v["rows"]);
        for (int i = Trace.S("Main.i", 1); Trace.C("i <= rows", i <= rows); i = Trace.S("Main.i", i + 1))
        {
            for (int j = Trace.S("Main.j", 1); Trace.C("j <= i", j <= i); j = Trace.S("Main.j", j + 1))
            {
                Trace.O("* ");
            }
            Trace.O("\n");
        }
        Trace.E("END rows=" + rows);
    }

    static void BreakContinue(Dictionary<string, int> v)
    {
        int stopAfter = Trace.S("Main.stopAfter", v["stopAfter"]);
        for (int i = Trace.S("Main.i", 1); Trace.C("i <= 10", i <= 10); i = Trace.S("Main.i", i + 1))
        {
            if (Trace.C("i % 3 == 0", i % 3 == 0))
            {
                Trace.E("CONTINUE");
                continue;
            }
            if (Trace.C("i > stopAfter", i > stopAfter))
            {
                Trace.E("BREAK");
                break;
            }
            Trace.O(i + " ");
        }
        Trace.O("\n");
        Trace.O("Loop finished\n");
        Trace.E("END stopAfter=" + stopAfter);
    }

    static void Main(string[] args)
    {
        var runs = new Dictionary<string, Action<Dictionary<string, int>>>
        {
            ["if-else"] = IfElse,
            ["switch"] = Switch,
            ["for-loop"] = ForLoop,
            ["while-loop"] = WhileLoop,
            ["do-while"] = DoWhile,
            ["foreach-loop"] = ForeachLoop,
            ["nested-loops"] = NestedLoops,
            ["break-continue"] = BreakContinue,
        };
        string key;
        while ((key = Console.ReadLine()) != null)
        {
            key = key.Trim();
            if (key.Length == 0) continue;
            string[] parts = key.Split('?');
            var values = new Dictionary<string, int>();
            if (parts.Length > 1)
                foreach (string pair in parts[1].Split('&'))
                {
                    string[] kv = pair.Split('=');
                    values[kv[0]] = int.Parse(kv[1]);
                }
            Console.WriteLine("# " + key);
            runs[parts[0]](values);
        }
    }
}
