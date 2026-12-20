---
id: oop-04
code: S4
title: Static and instance members
description: The difference between members that belong to each object and members that belong to the class, with static fields, static methods and static classes.
supplementary: true
status: approved
estimatedMinutes: 20
codeVerification: verified-compat
authors: ["AI-assisted draft (Claude), prepared for faculty review"]
reviewedBy: "Asst. Prof. Hitesh P. Patel"
reviewedOn: 2026-12-20
updated: 2026-12-12
---

# S4 Static and instance members

> Course 403: C#.NET · Supplementary module S4 · Supports CO1 · Not an official syllabus topic · Status: draft

## Learning objectives

After this module you will be able to:

- decide whether a member should be static or an instance member;
- use a static field to share one value between all objects;
- explain why `Main` cannot use instance members directly.

## Prerequisites

- [S3 Constructors](S3_Constructors.md).

## Introduction

Each student has a separate roll number, but the college has only one "next roll number". The first belongs to an
object. The second belongs to the class.

> **Everyday analogy:** Every student has a separate notebook, but the whole class reads one notice board.

> **Remember:** An **instance member** belongs to one object and is used through an object. A **static member**
> belongs to the class and is used through the class name.

| | Instance member | Static member |
|---|---|---|
| Number of copies | one for each object | one for the class |
| Used through | an object: `student.Name` | the class: `Student.Count` |
| Can use `this` | Yes | No |
| Can use instance members directly | Yes | No |

![Two objects with their own fields share one static field](diagrams/s4-static.svg "Figure S4: Instance fields and one shared static field")

### Program: automatic roll numbers

This is a **complete program** (Console App).

```csharp title="Program.cs" verify
using System;

class Student
{
    private static int _nextRoll = 101;          // one value for the whole class

    public static int Count { get; private set; }

    public int RollNumber { get; }               // one value for each object
    public string Name { get; }

    public Student(string name)
    {
        Name = name;
        RollNumber = _nextRoll;
        _nextRoll++;
        Count++;
    }

    public void Print()
    {
        Console.WriteLine(RollNumber + " " + Name);
    }
}

static class Grading                             // only static members, no objects
{
    public const int PassMark = 35;

    public static string Result(int marks)
    {
        return marks >= PassMark ? "Pass" : "Fail";
    }
}

class Program
{
    static void Main(string[] args)
    {
        Console.WriteLine("Students: " + Student.Count);

        Student asha = new Student("Asha");
        Student ravi = new Student("Ravi");
        asha.Print();
        ravi.Print();

        Console.WriteLine("Students: " + Student.Count);
        Console.WriteLine("40 marks: " + Grading.Result(40));
        Console.WriteLine("20 marks: " + Grading.Result(20));
    }
}
```

```text output
Students: 0
101 Asha
102 Ravi
Students: 2
40 marks: Pass
20 marks: Fail
```

**Step by step**

1. `Student.Count` can be read before any object exists, because it belongs to the class.
2. Each constructor call takes the next number from the one shared field `_nextRoll`.
3. `RollNumber` is different in every object; `Count` is the same for all.
4. `Grading` is a **static class**. It only groups related methods, so `new Grading()` is not allowed.

## Why this matters in Units 3 to 5

- `MessageBox.Show(...)` is a static method: you never create a `MessageBox` object.
- `button1.Hide()` is an instance method: it acts on one particular button.
- An event handler of a form is an instance method, because it uses the controls of that form.

## Common mistakes

| Mistake | Result |
|---|---|
| Using an instance member from `Main` without an object | Error CS0120 |
| Writing `asha.Count` for a static member | Error CS0176 |
| Creating an object of a static class | Error CS0712 |
| Making every member static to remove error CS0120 | All objects share one set of data |

## Exercises

1. Beginner: Name three static methods that you have already used in Unit 2.
2. Intermediate: Add a static method `Student.Reset()` that starts the numbering at 101 again.
3. Intermediate: Find the mistake: a student class has `public static string Name;` and every student shows the
   same name. Explain why.
4. Challenge: Write a class `Ticket` that gives every ticket a number and reports how many tickets were cancelled.

## Quick revision

- Instance data is stored in each object; static data exists once.
- Static members are used through the class name.
- A static method has no `this` object.

## Related modules

- Previous: [S3 Constructors](S3_Constructors.md)
- Next: [S5 Inheritance](S5_Inheritance.md)

## References

- Microsoft Learn: [Static classes and static class members](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/static-classes-and-static-class-members)
