using System;
using System.Collections.Generic;

class Program
{
    static bool IsBalanced(string text)
    {
        Stack<char> open = new Stack<char>();
        foreach (char c in text)
        {
            if (c == '(' || c == '[' || c == '{')
            {
                open.Push(c);
            }
            else if (c == ')' || c == ']' || c == '}')
            {
                if (open.Count == 0)
                {
                    return false;
                }
                char last = open.Pop();
                bool pair = (last == '(' && c == ')') || (last == '[' && c == ']') || (last == '{' && c == '}');
                if (!pair)
                {
                    return false;
                }
            }
        }
        return open.Count == 0;
    }

    static void Main(string[] args)
    {
        string[] expressions = { "(a + b) * c[1]", "{ x = (y]; }", "((a + b)", ")(", "no brackets" };
        foreach (string expression in expressions)
        {
            string result = IsBalanced(expression) ? "balanced" : "not balanced";
            Console.WriteLine("{0,-16} {1}", expression, result);
        }
    }
}
