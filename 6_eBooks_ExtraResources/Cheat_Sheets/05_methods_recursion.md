---
group: cheat-sheets
order: 5
title: Methods and recursion
summary: Parameters, ref, out, params, overloading and recursion.
units: [2]
---

# Methods and recursion

```csharp
static int Add(int a, int b) => a + b;
static void Twice(ref int x) => x *= 2;               // changes the caller's variable
static bool TryHalf(int x, out int half) { half = x / 2; return x % 2 == 0; }
static int Sum(params int[] values) { int t = 0; foreach (int v in values) t += v; return t; }
static int Power(int b, int e = 2) => e == 0 ? 1 : b * Power(b, e - 1);   // optional parameter
```

- **Value parameters** receive a copy. A copied reference still points to the same object.
- **Overloading:** same name, different parameter list. The return type alone is not enough.
- **Recursion** needs a base case and must move towards it, or the stack overflows.
