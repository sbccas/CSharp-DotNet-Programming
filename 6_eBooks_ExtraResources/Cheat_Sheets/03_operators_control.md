---
group: cheat-sheets
order: 3
title: Operators and control statements
summary: Operators, selection and loops.
units: [2]
---

# Operators and control statements

| Group | Operators |
|---|---|
| Arithmetic | `+ - * / %` (integer `/` drops the fraction) |
| Comparison | `== != < > <= >=` |
| Logical | `&& \|\| !` (`&&` and `\|\|` stop early) |
| Assignment | `= += -= *= /=` |
| Other | `++ -- ?: ?? ?.` |

```csharp
if (marks >= 35) Console.WriteLine("Pass"); else Console.WriteLine("Fail");

string grade = marks switch { >= 70 => "Distinction", >= 35 => "Pass", _ => "Fail" };

for (int i = 0; i < 5; i++) { }
while (x > 0) { x--; }          // may run zero times
do { x++; } while (x < 3);      // runs at least once
foreach (string name in names) { }
```

`break` leaves a loop or switch. `continue` goes to the next turn.
