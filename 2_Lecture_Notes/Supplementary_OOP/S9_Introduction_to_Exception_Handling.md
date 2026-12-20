---
id: oop-09
code: S9
title: Introduction to exception handling
description: What an exception is, try, catch and finally, the order of catch blocks, throwing an exception, and releasing resources with the using statement.
supplementary: true
status: approved
estimatedMinutes: 30
codeVerification: verified-compat
authors: ["AI-assisted draft (Claude), prepared for faculty review"]
reviewedBy: "Asst. Prof. Hitesh P. Patel"
reviewedOn: 2026-12-20
updated: 2026-12-12
---

# S9 Introduction to exception handling

> Course 403: C#.NET · Supplementary module S9 · Supports CO1 · Not an official syllabus topic · Status: draft

## Learning objectives

After this module you will be able to:

- handle a run-time error with `try`, `catch` and `finally`;
- order several `catch` blocks correctly;
- throw an exception when an argument is not valid;
- use a `using` statement for an object that must be released.

## Prerequisites

- [S5 Inheritance](S5_Inheritance.md) and [S7 Abstract classes and interfaces](S7_Abstract_Classes_and_Interfaces.md).

## Introduction

Some problems appear only while a program runs: the user types letters instead of a number, a file is missing, the
database server is switched off. Without handling, such a problem ends the program.

> **Everyday analogy:** When a lift stops between floors, it does not continue as if nothing had happened. It raises
> an alarm, and somebody who knows what to do takes over.

> **Remember:** An **exception** is an object that describes a run-time error. `throw` raises it. The program then
> looks for a matching `catch` block, first in the current method and then in the methods that called it.

## The parts

| Part | Purpose |
|---|---|
| `try` | contains the statements that may fail |
| `catch (Type e)` | runs when an exception of that type, or of a derived type, occurs |
| `finally` | runs whether an exception occurred or not; used for cleaning up |
| `throw` | raises an exception |

Exception classes form an inheritance tree with `Exception` at the top. Several `catch` blocks are tested from top
to bottom, so the **special** type must come before the **general** type.

![Two paths through a try statement, with and without an exception](diagrams/s9-exceptions.svg "Figure S9: The order of execution with and without an exception")

### Program: reading marks safely

This is a **complete program** (Console App).

```csharp title="Program.cs" verify
using System;

class Program
{
    static int ParseMarks(string text)
    {
        int marks = int.Parse(text);                     // may throw FormatException or OverflowException
        if (marks < 0 || marks > 100)
        {
            throw new ArgumentOutOfRangeException(nameof(text), "Marks must be from 0 to 100.");
        }
        return marks;
    }

    static void Test(string text)
    {
        Console.WriteLine("Input: " + text);
        try
        {
            int marks = ParseMarks(text);
            Console.WriteLine("  Marks accepted: " + marks);
        }
        catch (FormatException)
        {
            Console.WriteLine("  Not a whole number.");
        }
        catch (ArgumentOutOfRangeException)
        {
            Console.WriteLine("  Outside the range 0 to 100.");
        }
        catch (Exception e)                              // general type last
        {
            Console.WriteLine("  Other problem: " + e.GetType().Name);
        }
        finally
        {
            Console.WriteLine("  Check finished.");
        }
    }

    static void Main(string[] args)
    {
        Test("72");
        Test("seventy");
        Test("150");
        Test("99999999999");
        Console.WriteLine("The program continues.");
    }
}
```

```text output
Input: 72
  Marks accepted: 72
  Check finished.
Input: seventy
  Not a whole number.
  Check finished.
Input: 150
  Outside the range 0 to 100.
  Check finished.
Input: 99999999999
  Other problem: OverflowException
  Check finished.
The program continues.
```

**Step by step**

1. For "72" no exception occurs. The `catch` blocks are skipped, and `finally` runs.
2. For "seventy", `int.Parse` throws. The rest of `ParseMarks` and of the `try` block is skipped.
3. For "150", our own `throw` statement reports a value that is a number but not valid as marks.
4. For "99999999999", an `OverflowException` occurs. Only the general block matches it.
5. `finally` runs in every case, and the program continues after the `try` statement.

> **Remember:** If wrong input is expected, `int.TryParse` is better than an exception. See
> [2.1 Data Type](../Unit-2/2.01_Data_Type.md). Use exceptions for situations that the method cannot solve itself.

## Releasing resources with using

Files and database connections must be closed even when an error occurs. Their classes implement `IDisposable`. A
`using` statement calls `Dispose` automatically at the end of its block.

```csharp title="Program.cs" verify
using System;

class DemoConnection : IDisposable            // stands in for a real connection
{
    public DemoConnection()
    {
        Console.WriteLine("Open");
    }

    public void Read(bool fail)
    {
        if (fail)
        {
            throw new InvalidOperationException("The server did not answer.");
        }
        Console.WriteLine("Read");
    }

    public void Dispose()
    {
        Console.WriteLine("Close");
    }
}

class Program
{
    static void Main(string[] args)
    {
        foreach (bool fail in new[] { false, true })
        {
            try
            {
                using (DemoConnection connection = new DemoConnection())
                {
                    connection.Read(fail);
                }
            }
            catch (InvalidOperationException e)
            {
                Console.WriteLine("Handled: " + e.Message);
            }
        }
    }
}
```

```text output
Open
Read
Close
Open
Close
Handled: The server did not answer.
```

In the second pass "Close" is printed **before** "Handled": the connection is released first, and then the `catch`
block runs.

## Why this matters in Units 3 to 5

- An event handler in **Windows Forms** should catch the errors it can explain and show a message with
  `MessageBox.Show`, instead of letting the program end.
- **ADO.NET** code opens connections in a `using` statement and catches the exception type of its provider, for
  example `SqlException` for SQL Server.

## Common mistakes

| Mistake | Result |
|---|---|
| `catch (Exception)` before a special type | Error CS0160 |
| An empty `catch` block | The error disappears and nobody can find the cause |
| `throw e;` to pass an exception on | The original place of the error is lost; write `throw;` |
| Showing `e.ToString()` to the user | Technical details are exposed; show a clear message instead |

## Exercises

1. Beginner: Which parts of the first program run for the input "-5"? Check your answer by adding the call.
2. Intermediate: Change the class `Account` of module [S2](S2_Properties_and_Encapsulation.md) so that `Withdraw`
   throws an `InvalidOperationException` when the balance is too low.
3. Intermediate: Find the mistake: a student places `catch (Exception)` first "to be safe".
4. Challenge: Write a method that divides two numbers typed by the user and handles a wrong number and division by
   zero with separate messages.

## Quick revision

- `try` protects, `catch` handles, `finally` always cleans up.
- Special exception types come before general ones.
- `using` releases an object even when an exception occurs.

## Related modules

- Previous: [S8 Composition](S8_Composition.md)
- Back to [S1 Classes and objects](S1_Classes_and_Objects.md)

## References

- Microsoft Learn: [Exceptions and exception handling](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/exceptions/)
- Microsoft Learn: [using statement](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/statements/using)
