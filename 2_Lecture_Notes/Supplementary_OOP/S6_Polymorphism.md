---
id: oop-06
code: S6
title: Polymorphism
description: Method overloading chosen by the compiler, method overriding chosen at run time, virtual and override, calling the base version, and hiding with new.
supplementary: true
status: approved
estimatedMinutes: 35
codeVerification: verified-compat
authors: ["AI-assisted draft (Claude), prepared for faculty review"]
reviewedBy: "Asst. Prof. Hitesh P. Patel"
reviewedOn: 2026-12-20
updated: 2026-12-12
---

# S6 Polymorphism

> Course 403: C#.NET · Supplementary module S6 · Supports CO1 · Not an official syllabus topic · Status: draft

## Learning objectives

After this module you will be able to:

- distinguish overloading from overriding;
- write `virtual` and `override` methods;
- predict which method runs when a base variable refers to a derived object;
- override `ToString`.

## Prerequisites

- [S5 Inheritance](S5_Inheritance.md) and method overloading in [2.7 Functions](../Unit-2/2.07_Functions.md).

## Introduction

A program that prints bills for different kinds of customers could test the kind with a long `if` chain in many
places. With polymorphism the program says "print your bill", and each object does it in its own way.

> **Everyday analogy:** When the bell rings, students go to class, the office staff open the counter and the guard
> opens the gate. The signal is the same; the action depends on the person.

> **Remember:** **Polymorphism** means that the same call can run different code. In C# it appears as
> **overloading**, decided by the compiler, and **overriding**, decided at run time by the type of the object.

## Overloading and overriding

| | Overloading | Overriding |
|---|---|---|
| Where | usually in one class | in a base class and a derived class |
| Parameter list | must differ | must be the same |
| Keywords | none | `virtual` (or `abstract`) and `override` |
| Choice of method | by the compiler, from the arguments | at run time, from the type of the object |
| Other name | compile-time polymorphism | run-time polymorphism |

A derived class replaces the behaviour of a method only if the base class allows it with `virtual`. Inside the
overriding method, `base.Method()` runs the version of the base class.

![The call goes to the object, and the type of the object selects the method](diagrams/s6-dispatch.svg "Figure S6: One call, three results")

### Program: fees for different customers

This is a **complete program** (Console App).

```csharp title="Program.cs" verify
using System;

class Customer
{
    public string Name { get; }

    public Customer(string name)
    {
        Name = name;
    }

    public virtual decimal Fee(decimal amount)
    {
        return amount;
    }

    public override string ToString()        // replaces the version from object
    {
        return Name;
    }
}

class StudentCustomer : Customer
{
    public StudentCustomer(string name) : base(name) { }

    public override decimal Fee(decimal amount)
    {
        return amount / 2;                   // half price
    }
}

class MemberCustomer : Customer
{
    public MemberCustomer(string name) : base(name) { }

    public override decimal Fee(decimal amount)
    {
        return base.Fee(amount) - 100;       // uses the base version first
    }
}

class Program
{
    static void Show(int number)             // two overloads
    {
        Console.WriteLine("int: " + number);
    }

    static void Show(string text)
    {
        Console.WriteLine("string: " + text);
    }

    static void Main(string[] args)
    {
        Show(5);
        Show("five");

        Customer[] customers =
        {
            new Customer("Walk-in"),
            new StudentCustomer("Asha"),
            new MemberCustomer("Ravi")
        };
        foreach (Customer c in customers)
        {
            Console.WriteLine(c + " pays Rs. " + c.Fee(1000));
        }
    }
}
```

```text output
int: 5
string: five
Walk-in pays Rs. 1000
Asha pays Rs. 500
Ravi pays Rs. 900
```

**Step by step**

1. The compiler selects `Show(int)` or `Show(string)` from the argument. This is overloading.
2. All array elements have the type `Customer`, but they refer to objects of three classes.
3. `c.Fee(1000)` runs the version that belongs to the object. This is overriding.
4. Joining `c` with a string calls `ToString`, which is also an overridden method.
5. A new kind of customer needs a new class, but the loop does not change.

## Without override: hiding

If the derived class repeats a method without `override`, it only **hides** the base method. The type of the
variable then decides which version runs. The keyword `new` states that hiding is intended.

```csharp title="Program.cs" verify
using System;

class Device
{
    public virtual void Start() { Console.WriteLine("Device starts"); }
    public void Stop() { Console.WriteLine("Device stops"); }
}

class Printer : Device
{
    public override void Start() { Console.WriteLine("Printer warms up"); }
    public new void Stop() { Console.WriteLine("Printer finishes the page"); }
}

class Program
{
    static void Main(string[] args)
    {
        Printer printer = new Printer();
        Device device = printer;          // the same object

        printer.Start();
        device.Start();                   // overridden: the object decides
        printer.Stop();
        device.Stop();                    // hidden: the variable type decides
    }
}
```

```text output
Printer warms up
Printer warms up
Printer finishes the page
Device stops
```

## Why this matters in Units 3 to 5

- A form can override methods of its base class, for example `OnFormClosing`, to add its own behaviour.
- A loop over `Controls` can treat every control as a `Control`, while each control draws itself in its own way.

## Common mistakes

| Mistake | Result |
|---|---|
| `override` when the base method is not `virtual`, `abstract` or `override` | Error CS0506 |
| Repeating a `virtual` method without `override` | Warning CS0114; the base version runs through a base variable |
| Overloads that differ only in the return type | Error CS0111 |
| Casting to the wrong derived class: `(Teacher)person` | `InvalidCastException` at run time |

## Exercises

1. Beginner: State for each call in the first program whether overloading or overriding selects the method.
2. Intermediate: Add a class `StaffCustomer` that pays nothing. Which existing lines must change?
3. Intermediate: Predict the output of the second program if `Start` in `Printer` were also marked `new`.
4. Challenge: Override `ToString` in a class `Book` so that `Console.WriteLine(book)` prints the title and price.

## Quick revision

- Overloading: same name, different parameters, decided by the compiler.
- Overriding: `virtual` and `override`, decided by the object at run time.
- `new` hides a method and does not give run-time polymorphism.

## Related modules

- Previous: [S5 Inheritance](S5_Inheritance.md)
- Next: [S7 Abstract classes and interfaces](S7_Abstract_Classes_and_Interfaces.md)

## References

- Microsoft Learn: [Polymorphism](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/object-oriented/polymorphism)
- Microsoft Learn: [Knowing when to use override and new keywords](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/knowing-when-to-use-override-and-new-keywords)
