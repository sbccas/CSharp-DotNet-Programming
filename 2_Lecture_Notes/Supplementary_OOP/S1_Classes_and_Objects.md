---
id: oop-01
code: S1
title: Classes and objects
description: Why programs are divided into classes, how to declare a class with fields and methods, how to create objects, and what a reference variable holds.
supplementary: true
status: approved
estimatedMinutes: 25
codeVerification: verified-compat
authors: ["AI-assisted draft (Claude), prepared for faculty review"]
reviewedBy: "Asst. Prof. Hitesh P. Patel"
reviewedOn: 2026-12-20
updated: 2026-12-12
---

# S1 Classes and objects

> Course 403: C#.NET · Supplementary module S1 · Supports CO1 · Not an official syllabus topic · Status: draft

## Learning objectives

After this module you will be able to:

- explain the difference between a class and an object;
- declare a class with fields and methods;
- create objects with `new` and use their members;
- explain what happens when one object variable is assigned to another.

## Prerequisites

- [2.2 Variables](../Unit-2/2.02_Variables.md) and [2.7 Functions](../Unit-2/2.07_Functions.md).

## Introduction

A program that stores the name, marks and city of 60 students in separate arrays is hard to keep correct: one
wrong index mixes the data of two students. **Object-oriented programming** keeps the data of one student, and the
methods that work with it, together in one unit.

> **Everyday analogy:** An admission form is designed once, and then one copy is filled in for every student. The
> blank design is the class. Each filled copy is an object.

> **Remember:** A **class** is a type that describes data and behaviour. An **object** is one instance of that
> class, created at run time with its own values.

## Declaring a class

```csharp title="Class syntax (fragment)"
class Student                  // class name: a noun in PascalCase
{
    public string Name = "";   // field: data of one object
    public int Marks;          // field with the default value 0

    public bool HasPassed()    // method: what an object can do
    {
        return Marks >= 35;
    }
}
```

- The fields and methods inside a class are its **members**.
- A field that is not assigned gets a default value: 0 for numbers, `false` for `bool`, `null` for references.
- `public` fields are used here only to keep the first example short. Module
  [S2](S2_Properties_and_Encapsulation.md) replaces them with properties.

## Creating objects

`new Student()` creates an object and returns a **reference** to it. The variable stores the reference, not the
object itself. The dot operator reaches the members of the object.

![One class describes two objects, and three variables refer to them](diagrams/s1-class-objects.svg "Figure S1: One class, two objects, three variables")

### Program: students as objects

This is a **complete program** (Console App).

```csharp title="Program.cs" verify
using System;

class Student
{
    public string Name = "";
    public int Marks;

    public bool HasPassed()
    {
        return Marks >= 35;
    }

    public void Print()
    {
        Console.WriteLine(Name + ": " + Marks + (HasPassed() ? " (pass)" : " (fail)"));
    }
}

class Program
{
    static void Main(string[] args)
    {
        Student first = new Student();
        first.Name = "Asha";
        first.Marks = 72;

        Student second = new Student();
        second.Name = "Ravi";
        second.Marks = 28;

        first.Print();
        second.Print();

        Student other = second;          // copies the reference, not the object
        other.Marks = 40;
        second.Print();

        Console.WriteLine("other and second are the same object: " + ReferenceEquals(other, second));
        Console.WriteLine("first and second are the same object: " + ReferenceEquals(first, second));
    }
}
```

```text output
Asha: 72 (pass)
Ravi: 28 (fail)
Ravi: 40 (pass)
other and second are the same object: True
first and second are the same object: False
```

**Step by step**

1. Two `new` expressions create two objects. Each object has its own `Name` and `Marks`.
2. `first.Print()` runs the method for the first object, so `Name` means "Asha" inside the method.
3. `Student other = second` creates no object. Both variables refer to the same student.
4. The change through `other` is therefore visible through `second`.

## Why this matters in Units 3 to 5

- In **Windows Forms**, a form is a class. `new Button()` creates a button object, and `button1.Text` uses one of
  its members.
- In **ADO.NET**, a database connection is an object that is created from a connection class.

## Common mistakes

| Mistake | Result |
|---|---|
| Using a local object variable before it is assigned | Error CS0165 |
| Using a member through a variable that holds `null` | `NullReferenceException` at run time |
| Expecting `b = a` to copy the object | Both variables refer to one object |

## Exercises

1. Beginner: Write a class `Book` with a title, a price and a method that prints both. Create two books.
2. Beginner: Predict the output if `other.Name = "Meera";` is added before the last `second.Print()`.
3. Intermediate: Store three `Student` objects in an array and print only those who have passed.
4. Challenge: Write a method `static Student Better(Student a, Student b)` that returns the student with the
   higher marks. Explain why no object is copied.

## Quick revision

- A class is the description; an object is one instance with its own data.
- `new` creates an object and gives a reference to it.
- Assigning an object variable copies the reference.

## Related modules

- Next: [S2 Properties and encapsulation](S2_Properties_and_Encapsulation.md)
- [2.2 Variables](../Unit-2/2.02_Variables.md)

## References

- Microsoft Learn: [Introduction to classes](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/types/classes)
- Microsoft Learn: [Objects](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/object-oriented/objects)
