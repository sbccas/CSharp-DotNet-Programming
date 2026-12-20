// Recorder used by woven reference programs (see TraceWeaver). Every call appends one record:
//   <kind> <line> <method><detail> | <variables> [ | > <text printed since the previous record>]
// Kinds: E enter method, S statement done, C condition tested, N foreach has no more elements, J break/continue/throw,
// R return or end of method, K exception caught, X unhandled exception.
// Variables are written with their values. An object is written once, as @n followed by its contents, and
// afterwards only as @n, so two variables that refer to the same object show the same number.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Text;

static class __T
{
    public static StringWriter Out = new StringWriter();
    public static List<string> Records = new List<string>();
    /// <summary>"line|names" of the assignments of each S record (used to check the hand-written L06/L07 mirrors).</summary>
    public static List<string> Writes = new List<string>();
    static int line;
    static int printed;

    public static void Reset()
    {
        Out = new StringWriter();
        Records = new List<string>();
        Writes = new List<string>();
        line = 0;
        printed = 0;
    }

    public static string Encode(string s) => s.Replace("\\", "\\\\").Replace("\n", "\\n");

    static void Add(string head, object[] vars, string writes = "")
    {
        string all = Out.ToString().Replace("\r\n", "\n");
        string text = all.Substring(printed);
        printed = all.Length;
        Records.Add(head + " | " + Describe(vars) + (text == "" ? "" : " | > " + Encode(text)));
        Writes.Add(writes);
    }

    public static void At(int l) => line = l;
    public static void E(int l, string m, params object[] v) { line = l; Add("E " + l + " " + m, v); }
    public static void S(int l, string m, string writes, params object[] v) => Add("S " + l + " " + m, v, writes);
    public static void N(int l, string m, params object[] v) => Add("N " + l + " " + m, v);
    public static void J(int l, string m, params object[] v) => Add("J " + l + " " + m, v);
    public static bool C(int l, string m, string text, bool value, params object[] v)
    {
        line = l;
        Add("C " + l + " " + m + " " + text + " = " + value, v);
        return value;
    }
    public static void R(int l, string m, string eq, object value, params object[] v)
    {
        var all = new List<object>(v);
        if (eq != "") { all.Add("return"); all.Add(value); }
        Add("R " + l + " " + m, all.ToArray());
    }
    public static void K(int l, string m, Exception e, params object[] v) => Add("K " + l + " " + m + " " + e.GetType().Name + " from line " + line, v);
    public static void X(Exception e) => Add("X " + line + " " + e.GetType().Name, new object[0]);

    // ---- values -----------------------------------------------------------------------------------------
    static readonly Dictionary<Type, string> Names = new Dictionary<Type, string>
    {
        [typeof(int)] = "int", [typeof(long)] = "long", [typeof(short)] = "short", [typeof(byte)] = "byte", [typeof(double)] = "double",
        [typeof(float)] = "float", [typeof(decimal)] = "decimal", [typeof(char)] = "char", [typeof(bool)] = "bool",
        [typeof(string)] = "string", [typeof(object)] = "object",
    };

    static string Name(Type t)
    {
        if (Names.TryGetValue(t, out string n)) return n;
        if (t.IsArray) return Name(t.GetElementType()) + "[" + new string(',', t.GetArrayRank() - 1) + "]";
        if (t.IsGenericType) return t.Name.Substring(0, t.Name.IndexOf('`')) + "<" + string.Join(",", t.GetGenericArguments().Select(Name)) + ">";
        return t.Name;
    }

    static string Describe(object[] vars)
    {
        var ids = new Dictionary<object, int>(ReferenceEqualityComparer.Instance);
        var parts = new List<string>();
        for (int i = 0; i < vars.Length; i += 2)
        {
            string name = (string)vars[i];
            bool boxed = name.StartsWith("*");
            parts.Add((boxed ? name.Substring(1) : name) + "=" + Value(vars[i + 1], boxed, ids));
        }
        return string.Join("; ", parts);
    }

    static string Value(object v, bool boxed, Dictionary<object, int> ids)
    {
        switch (v)
        {
            case null: return "null";
            case string s: return "\"" + s + "\"";
        }
        Type t = v.GetType();
        if (t.IsPrimitive || v is decimal)
        {
            string text = v is char c ? "'" + c + "'" : Convert.ToString(v, CultureInfo.InvariantCulture);
            if (!boxed) return text;
            return Ref(v, ids, () => "box " + Name(t) + "{" + text + "}");
        }
        if (t.IsValueType) return Name(t) + Fields(v, t, ids);
        return Ref(v, ids, () => Contents(v, t, ids));
    }

    static string Ref(object v, Dictionary<object, int> ids, Func<string> contents)
    {
        if (ids.TryGetValue(v, out int id)) return "@" + id;
        ids[v] = ids.Count + 1;
        return "@" + ids[v] + " " + contents();
    }

    static string Fields(object v, Type t, Dictionary<object, int> ids) =>
        "{" + string.Join(",", t.GetFields(BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic)
            .OrderBy(f => f.MetadataToken).Select(f => f.Name + "=" + Value(f.GetValue(v), f.FieldType == typeof(object), ids))) + "}";

    static string Contents(object v, Type t, Dictionary<object, int> ids)
    {
        string List(IEnumerable items, bool boxed = false) =>
            "{" + string.Join(",", items.Cast<object>().Select(x => boxed ? Inline(x) : Value(x, false, ids))) + "}";
        if (v is Array { Rank: 1 } a) return Name(t.GetElementType()) + "[" + a.Length + "]" + List(a);
        if (v is Array { Rank: 2 } m)
        {
            var rows = Enumerable.Range(0, m.GetLength(0)).Select(r =>
                string.Join(",", Enumerable.Range(0, m.GetLength(1)).Select(c => Value(m.GetValue(r, c), false, ids))));
            return Name(t.GetElementType()) + "[" + m.GetLength(0) + "," + m.GetLength(1) + "]{" + string.Join("|", rows) + "}";
        }
        if (v is ArrayList al) return "ArrayList#" + al.Count + "/" + al.Capacity + List(al, true);
        if (v is Hashtable h)
            return "Hashtable#" + h.Count + "{" + string.Join(",", h.Keys.Cast<object>().Select(k => Inline(k) + ":" + Inline(h[k])).OrderBy(x => x, StringComparer.Ordinal)) + "}";
        if (t.IsGenericType)
        {
            string n = Name(t);
            if (n.StartsWith("List<")) return n + "#" + t.GetProperty("Count").GetValue(v) + "/" + t.GetProperty("Capacity").GetValue(v) + List((IEnumerable)v);
            if (v is IDictionary d)
            {
                var entries = new List<string>();
                foreach (DictionaryEntry e in d) entries.Add(Value(e.Key, false, ids) + ":" + Value(e.Value, false, ids));
                return n + "#" + d.Count + "{" + string.Join(",", entries) + "}";
            }
            return n + "#" + t.GetProperty("Count").GetValue(v) + List((IEnumerable)v);
        }
        return Name(t) + Fields(v, t, ids);
    }

    /// <summary>Element of a non-generic collection: the runtime type is part of what students should see.</summary>
    static string Inline(object x) => x == null ? "null" : x is string ? "\"" + x + "\"" : Name(x.GetType()) + " " + Convert.ToString(x, CultureInfo.InvariantCulture);
}
