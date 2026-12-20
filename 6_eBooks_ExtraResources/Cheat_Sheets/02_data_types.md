---
group: cheat-sheets
order: 2
title: C# data types and conversions
summary: Common types, ranges and safe ways to convert.
units: [2]
---

# C# data types and conversions

| Type | Size | Use |
|---|---|---|
| `int` | 32 bit | whole numbers, about ±2.1 billion |
| `long` | 64 bit | very large whole numbers, suffix `L` |
| `double` | 64 bit | measurements, suffix optional |
| `decimal` | 128 bit | money, suffix `m` |
| `bool` | | `true` or `false` |
| `char` | 16 bit | one character, single quotes |
| `string` | reference | text, immutable |

```csharp
int a = 10; long b = a;                 // implicit: nothing is lost
double d = 9.7; int i = (int)d;         // explicit: 9, the fraction is cut
int n = int.Parse("42");                // FormatException if not a number
if (int.TryParse(text, out int value))  // safe for user input
{
    Console.WriteLine(value);
}
int r = Convert.ToInt32(9.7);           // 10, rounds
```

`var` lets the compiler infer the type. `const` is fixed at compile time; `readonly` can be set in a constructor.
