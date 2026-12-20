---
id: oop-03
code: S3
title: Constructors
description: Constructors with and without parameters, constructor overloading, chaining with this, the order of initialisation and object initializers.
supplementary: true
status: approved
estimatedMinutes: 25
codeVerification: verified-compat
authors: ["AI-assisted draft (Claude), prepared for faculty review"]
reviewedBy: "Asst. Prof. Hitesh P. Patel"
reviewedOn: 2026-12-20
updated: 2026-12-12
---

# S3 Constructors

> Course 403: C#.NET · Supplementary module S3 · Supports CO1 · Not an official syllabus topic · Status: draft

## Learning objectives

After this module you will be able to:

- write a constructor that gives an object a valid start;
- overload constructors and call one from another with `this(...)`;
- state when the compiler supplies a default constructor;
- use an object initializer.

## Prerequisites

- [S2 Properties and encapsulation](S2_Properties_and_Encapsulation.md).

## Introduction

In module S1 an object was created first and filled in afterwards. Between those two steps the object was
incomplete: a student without a name. A constructor closes that gap.

> **Everyday analogy:** A library card is issued only after the counter has entered the name and the number. Nobody
> receives a blank card.

> **Remember:** A **constructor** is a member with the same name as the class and no return type. It runs when an
> object is created with `new`.

## Rules

- A class can have several constructors with different parameter lists.
- If a class has **no** constructor, the compiler supplies a public one without parameters.
- As soon as you write a constructor, the compiler supplies none.
- `this(...)` after the parameter list calls another constructor of the same class first.
- Field initializers run before the body of the constructor.

![Order of work when an object is created](diagrams/s3-construction.svg "Figure S3: What happens during new Book(...)")

### Program: three ways to create a book

This is a **complete program** (Console App).

```csharp title="Program.cs" verify
using System;

class Book
{
    private int _copies = 1;                       // field initializer

    public string Title { get; }
    public decimal Price { get; }
    public string Shelf { get; set; } = "not assigned";

    public Book(string title, decimal price)
    {
        Console.WriteLine("  Book(title, price) runs, copies = " + _copies);
        Title = title;
        Price = price < 0 ? 0 : price;
    }

    public Book(string title) : this(title, 0)     // runs the constructor above first
    {
        Console.WriteLine("  Book(title) runs");
    }

    public void Print()
    {
        Console.WriteLine(Title + ", Rs. " + Price + ", shelf: " + Shelf);
    }
}

class Program
{
    static void Main(string[] args)
    {
        Console.WriteLine("Two arguments:");
        Book first = new Book("C# Basics", 350);
        first.Print();

        Console.WriteLine("One argument:");
        Book second = new Book("Course handout");
        second.Print();

        Console.WriteLine("With an object initializer:");
        Book third = new Book("Data Structures", 420) { Shelf = "B2" };
        third.Print();

        // Book empty = new Book();   does not compile: no constructor without parameters
    }
}
```

```text output
Two arguments:
  Book(title, price) runs, copies = 1
C# Basics, Rs. 350, shelf: not assigned
One argument:
  Book(title, price) runs, copies = 1
  Book(title) runs
Course handout, Rs. 0, shelf: not assigned
With an object initializer:
  Book(title, price) runs, copies = 1
Data Structures, Rs. 420, shelf: B2
```

**Step by step**

1. `_copies` is already 1 when the constructor body starts, because field initializers run first.
2. `Title` and `Price` have no `set` accessor. A constructor may assign them, and nothing can change them later.
3. `new Book("Course handout")` runs the constructor with two parameters first and then its own body.
4. An **object initializer** in braces assigns properties after the constructor has finished.

## Why this matters in Units 3 to 5

- The constructor of a **form** calls `InitializeComponent()`, which creates the buttons and labels. Code that uses
  a control must run after that call.
- A **connection object** can receive its connection string as a constructor argument.

## Common mistakes

| Mistake | Result |
|---|---|
| Calling `new Book()` when only constructors with parameters exist | Error CS1729 (CS7036 if the class has only one constructor) |
| Writing `public void Book()` as a constructor | Error CS0542 |
| Assigning a get-only property in an ordinary method | Error CS0200 |

## Exercises

1. Beginner: Write a class `Circle` whose constructor receives the radius, and a calculated property `Area`.
2. Intermediate: Add a constructor `Circle()` that uses radius 1 by calling the first constructor with `this`.
3. Intermediate: Predict the output of `new Book("Notes", -5).Print();`.
4. Challenge: Write a class `Date` with a constructor that receives day, month and year and replaces an impossible
   month by 1. Discuss why silent correction can be a bad choice, then read module
   [S9](S9_Introduction_to_Exception_Handling.md).

## Quick revision

- A constructor has the name of the class and no return type.
- Your own constructor replaces the default one.
- `this(...)` avoids repeating code in overloaded constructors.

## Related modules

- Previous: [S2 Properties and encapsulation](S2_Properties_and_Encapsulation.md)
- Next: [S4 Static and instance members](S4_Static_and_Instance_Members.md)

## References

- Microsoft Learn: [Constructors](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/constructors)
- Microsoft Learn: [Object and collection initializers](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/object-and-collection-initializers)
