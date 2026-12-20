---
id: oop-07
code: S7
title: Abstract classes and interfaces
description: Abstract classes with abstract methods, interfaces as contracts, implementing several interfaces, and how to choose between the two.
supplementary: true
status: approved
estimatedMinutes: 35
codeVerification: verified-compat
authors: ["AI-assisted draft (Claude), prepared for faculty review"]
reviewedBy: "Asst. Prof. Hitesh P. Patel"
reviewedOn: 2026-12-20
updated: 2026-12-12
---

# S7 Abstract classes and interfaces

> Course 403: C#.NET · Supplementary module S7 · Supports CO1 · Not an official syllabus topic · Status: draft

## Learning objectives

After this module you will be able to:

- write an abstract class with abstract and ordinary members;
- declare and implement an interface;
- use a variable of an interface type;
- choose between an abstract class and an interface.

## Prerequisites

- [S6 Polymorphism](S6_Polymorphism.md).

## Introduction

What is the area of "a shape"? The question has no answer until the kind of shape is known. A general class can
still state that **every shape must have an area**. This is **abstraction**: describing what something does
and leaving out how it is done.

> **Everyday analogy:** A wall socket is an agreement. Any device with the right plug works, and the socket does not
> know whether it feeds a lamp or a charger.

> **Remember:** An **abstract class** is an incomplete base class that cannot be created with `new`. An
> **interface** is a contract: a list of members that a class promises to provide.

| | Abstract class | Interface |
|---|---|---|
| Keyword | `abstract class Shape` | `interface IPrintable` |
| Create an object of it | No | No |
| Instance fields and constructors | Yes | No |
| How many can a class use | one base class | several interfaces |
| Relationship | is a kind of | can do |
| Choose it when | related classes share code and data | different classes offer the same ability |

> **Modern .NET note:** Since C# 8.0 an interface may also contain a default implementation of a member. This course
> uses interfaces only as contracts.

![Two shapes complete the abstract class, and two unrelated classes implement the interface](diagrams/s7-abstract-interface.svg "Figure S7: An abstract base class and an interface")

### Program: shapes and printable items

This is a **complete program** (Console App).

```csharp title="Program.cs" verify
using System;

interface IPrintable
{
    void Print();
}

abstract class Shape : IPrintable
{
    public string Name { get; }

    protected Shape(string name)
    {
        Name = name;
    }

    public abstract double Area();            // no body: every derived class must supply it

    public void Print()                       // ordinary method, shared by all shapes
    {
        Console.WriteLine(Name + ", area " + Area().ToString("0.00"));
    }
}

class Rectangle : Shape
{
    private readonly double _width;
    private readonly double _height;

    public Rectangle(double width, double height) : base("Rectangle")
    {
        _width = width;
        _height = height;
    }

    public override double Area()
    {
        return _width * _height;
    }
}

class Circle : Shape
{
    private readonly double _radius;

    public Circle(double radius) : base("Circle")
    {
        _radius = radius;
    }

    public override double Area()
    {
        return Math.PI * _radius * _radius;
    }
}

class Notice : IPrintable                     // not a shape, but it can be printed
{
    public string Text { get; set; } = "";

    public void Print()
    {
        Console.WriteLine("NOTICE: " + Text);
    }
}

class Program
{
    static void Main(string[] args)
    {
        IPrintable[] items =
        {
            new Rectangle(4, 2.5),
            new Circle(1.5),
            new Notice { Text = "Library closes at 5 pm" }
        };
        foreach (IPrintable item in items)
        {
            item.Print();
        }

        // Shape s = new Shape("Unknown");   does not compile: Shape is abstract
    }
}
```

```text output
Rectangle, area 10.00
Circle, area 7.07
NOTICE: Library closes at 5 pm
```

**Step by step**

1. `Area` has no body in `Shape`. The compiler forces `Rectangle` and `Circle` to write one.
2. `Print` is written once in `Shape` and calls the `Area` of the actual object.
3. `Notice` has nothing in common with a shape except the ability to be printed, so only the interface fits.
4. The loop knows only `IPrintable`. Each object supplies its own `Print`.

## Why this matters in Units 3 to 5

- In **Windows Forms**, several unrelated controls can be the accept button of a form, because the property
  `AcceptButton` has the interface type `IButtonControl`. `Button` and `LinkLabel` both implement it.
- ADO.NET providers share common contracts. Connection classes implement `IDbConnection` and derive from the
  abstract class `DbConnection`, so connections to different databases are used in the same way.
- Database objects implement `IDisposable`. This interface is the reason they can be used in a `using` statement.

## Common mistakes

| Mistake | Result |
|---|---|
| `new` with an abstract class or an interface | Error CS0144 |
| Leaving out an abstract method in a derived class | Error CS0534 |
| Leaving out a member of an interface | Error CS0535 |
| Implementing an interface member without `public` | Error CS0737 |

## Exercises

1. Beginner: Add a class `Square` to the program. How few lines are enough?
2. Intermediate: Declare an interface `ISaveable` with a method `Save()` and implement it in `Notice` as a second
   interface.
3. Intermediate: Choose an abstract class or an interface for: kinds of employees who share a salary calculation;
   objects that can be exported to a file. Give a reason.
4. Challenge: Write a method `static double TotalArea(Shape[] shapes)` and test it with shapes of both kinds.

## Quick revision

- An abstract class may contain finished and unfinished members.
- An interface states what a class can do, not how.
- A class has one base class but may implement many interfaces.

## Related modules

- Previous: [S6 Polymorphism](S6_Polymorphism.md)
- Next: [S8 Composition](S8_Composition.md)

## References

- Microsoft Learn: [Abstract and sealed classes](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/abstract-and-sealed-classes-and-class-members)
- Microsoft Learn: [Interfaces](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/types/interfaces)
