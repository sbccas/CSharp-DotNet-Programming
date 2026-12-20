---
group: cheat-sheets
order: 4
title: Arrays and collections
summary: Arrays, List, Dictionary, Stack and Queue.
units: [2]
---

# Arrays and collections

```csharp
int[] a = new int[5];           // five zeros, fixed length
int[,] grid = new int[3, 4];    // rectangular: grid.GetLength(0) rows
int[][] jagged = new int[3][];  // rows of different length
Array.Sort(a); Array.Reverse(a); int at = Array.IndexOf(a, 7);
```

| Collection | Add | Read | Note |
|---|---|---|---|
| `List<T>` | `Add` | `list[i]` | grows as needed; `Count` |
| `Dictionary<K,V>` | `Add(k, v)` | `TryGetValue` | unique keys |
| `Stack<T>` | `Push` | `Pop`, `Peek` | last in, first out |
| `Queue<T>` | `Enqueue` | `Dequeue`, `Peek` | first in, first out |

Arrays use `Length`; collections use `Count`. Index from 0 to `Length - 1`; outside it raises
`IndexOutOfRangeException`.
