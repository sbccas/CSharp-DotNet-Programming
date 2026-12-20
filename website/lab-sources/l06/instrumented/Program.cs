// Instrumented mirror of the Lab L06 reference programs. Same statements, same order, plus calls that
// print verification events. Standard input: one run key per line, such as "recursion?n=4" (from scenarios.json).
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
    // basic-call
    static int Square1(int number)
    {
        Trace.E("CALL Square(number=" + number + ")");
        int result = Trace.S("Square.result", number * number);
        Trace.E("RET Square=" + result);
        return result;
    }

    static void BasicCall(Dictionary<string, int> v)
    {
        int side = Trace.S("Main.side", v["side"]);
        int area = Trace.S("Main.area", Square1(side));
        Trace.O("Area = " + area + "\n");
        Trace.E("END side=" + side + ", area=" + area);
    }

    // parameters
    static int BillAmount(int quantity, int price, int discount)
    {
        Trace.E("CALL BillAmount(quantity=" + quantity + ", price=" + price + ", discount=" + discount + ")");
        int amount = Trace.S("BillAmount.amount", quantity * price - discount);
        Trace.E("RET BillAmount=" + amount);
        return amount;
    }

    static void Parameters(Dictionary<string, int> v)
    {
        int qty = Trace.S("Main.qty", v["qty"]);
        int bill = Trace.S("Main.bill", BillAmount(qty, 40, 10));
        Trace.O("Quantity: " + qty + "\n");
        Trace.O("Bill: " + bill + "\n");
        Trace.E("END qty=" + qty + ", bill=" + bill);
    }

    // pass-by-value
    static void AddBonusByValue(int marks)
    {
        Trace.E("CALL AddBonus(marks=" + marks + ")");
        marks = Trace.S("AddBonus.marks", marks + 5);
        Trace.O("Inside AddBonus: " + marks + "\n");
        Trace.E("RET AddBonus");
    }

    static void PassByValue(Dictionary<string, int> v)
    {
        int score = Trace.S("Main.score", v["score"]);
        AddBonusByValue(score);
        Trace.O("After the call: " + score + "\n");
        Trace.E("END score=" + score);
    }

    // ref-out
    static void AddBonusByRef(ref int marks)
    {
        Trace.E("CALL AddBonus(marks=" + marks + ")");
        marks = Trace.S("AddBonus.marks", marks + 5);
        Trace.E("RET AddBonus");
    }

    static void Divide(int a, int b, out int quotient, out int remainder)
    {
        Trace.E("CALL Divide(a=" + a + ", b=" + b + ", quotient=out, remainder=out)");
        quotient = Trace.S("Divide.quotient", a / b);
        remainder = Trace.S("Divide.remainder", a % b);
        Trace.E("RET Divide");
    }

    static void RefOut(Dictionary<string, int> v)
    {
        int score = Trace.S("Main.score", 60);
        AddBonusByRef(ref score);
        Trace.O("Score: " + score + "\n");

        int total = Trace.S("Main.total", v["total"]);
        int groups = Trace.S("Main.groups", v["groups"]);
        int q;
        int r;
        Divide(total, groups, out q, out r);
        Trace.O(total + " / " + groups + " = " + q + " remainder " + r + "\n");
        Trace.E("END score=" + score + ", total=" + total + ", groups=" + groups + ", q=" + q + ", r=" + r);
    }

    // nested-calls
    static int Square2(int x)
    {
        Trace.E("CALL Square(x=" + x + ")");
        int r = x * x;
        Trace.E("RET Square=" + r);
        return r;
    }

    static int SumOfSquares(int a, int b)
    {
        Trace.E("CALL SumOfSquares(a=" + a + ", b=" + b + ")");
        int first = Trace.S("SumOfSquares.first", Square2(a));
        int second = Trace.S("SumOfSquares.second", Square2(b));
        int r = first + second;
        Trace.E("RET SumOfSquares=" + r);
        return r;
    }

    static void NestedCalls(Dictionary<string, int> v)
    {
        int a = Trace.S("Main.a", v["a"]);
        int b = Trace.S("Main.b", v["b"]);
        int answer = Trace.S("Main.answer", SumOfSquares(a, b));
        Trace.O("Sum of squares = " + answer + "\n");
        Trace.E("END a=" + a + ", b=" + b + ", answer=" + answer);
    }

    // recursion
    static int Factorial(int n)
    {
        Trace.E("CALL Factorial(n=" + n + ")");
        if (Trace.C("n <= 1", n <= 1))
        {
            Trace.E("RET Factorial=1");
            return 1;
        }
        int r = n * Factorial(n - 1);
        Trace.E("RET Factorial=" + r);
        return r;
    }

    static void Recursion(Dictionary<string, int> v)
    {
        int n = Trace.S("Main.n", v["n"]);
        int result = Trace.S("Main.result", Factorial(n));
        Trace.O(n + "! = " + result + "\n");
        Trace.E("END n=" + n + ", result=" + result);
    }

    static void Main(string[] args)
    {
        var runs = new Dictionary<string, Action<Dictionary<string, int>>>
        {
            ["basic-call"] = BasicCall,
            ["parameters"] = Parameters,
            ["pass-by-value"] = PassByValue,
            ["ref-out"] = RefOut,
            ["nested-calls"] = NestedCalls,
            ["recursion"] = Recursion,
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
