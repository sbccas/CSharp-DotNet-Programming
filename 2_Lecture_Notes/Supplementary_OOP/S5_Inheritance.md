---
id: oop-05
code: S5
title: Inheritance
description: Base and derived classes, the is-a relationship, calling a base constructor, protected members, and the limits of inheritance in C#.
supplementary: true
status: approved
estimatedMinutes: 30
codeVerification: verified-compat
authors: ["AI-assisted draft (Claude), prepared for faculty review"]
reviewedBy: "Asst. Prof. Hitesh P. Patel"
reviewedOn: 2026-12-20
updated: 2026-12-12
---

# S5 Inheritance

> Course 403: C#.NET · Supplementary module S5 · Supports CO1 · Not an official syllabus topic · Status: draft

## Learning objectives

After this module you will be able to:

- derive one class from another and use the inherited members;
- call a constructor of the base class with `base(...)`;
- test whether inheritance fits, using the "is a" question;
- state which members a derived class can use.

## Prerequisites

- [S2 Properties and encapsulation](S2_Properties_and_Encapsulation.md) and [S3 Constructors](S3_Constructors.md).

## Introduction

Students and teachers both have a name and a phone number. Writing these members in two classes means that every
correction has to be made twice. With inheritance the common part is written once.

> **Everyday analogy:** Every vehicle has a registration number. A bus is a vehicle, so it has one too, and it also
> has a number of seats.

> **Remember:** With **inheritance**, a **derived class** receives the members of a **base class** and can add its
> own members. The derived class must be a special kind of the base class.

## Syntax and rules

```csharp title="Inheritance syntax (fragment)"
class Person { }              // base class
class Student : Person { }    // derived class: a student is a person
```

- A class can have only **one** direct base class. It can implement several interfaces (module S7).
- The constructor of the base class always runs before the body of the derived constructor.
- Constructors are not inherited. `base(...)` selects the base constructor and passes the arguments.
- Private members exist in the object but cannot be used by name in the derived class. `protected` members can.
- A class marked `sealed` cannot be used as a base class.
- Every class is derived, directly or indirectly, from `object`. That is why every object has `ToString()`.

![Student and Teacher inherit the members of Person](diagrams/s5-inheritance.svg "Figure S5: A class diagram: the arrow points from the derived class to the base class")

### Program: people in a college

This is a **complete program** (Console App).

```csharp title="Program.cs" verify
using System;

class Person
{
    public string Name { get; }
    protected string Phone { get; }

    public Person(string name, string phone)
    {
        Console.WriteLine("  Person constructor for " + name);
        Name = name;
        Phone = phone;
    }

    public void PrintContact()
    {
        Console.WriteLine(Name + ", phone " + Phone);
    }
}

class Student : Person
{
    public int Semester { get; }

    public Student(string name, string phone, int semester) : base(name, phone)
    {
        Console.WriteLine("  Student constructor for " + name);
        Semester = semester;
    }

    public void PrintCard()
    {
        Console.WriteLine(Name + ", semester " + Semester + ", call " + Phone);
    }
}

class Teacher : Person
{
    public string Subject { get; }

    public Teacher(string name, string phone, string subject) : base(name, phone)
    {
        Subject = subject;
    }
}

class Program
{
    static void Main(string[] args)
    {
        Student student = new Student("Asha", "555-0101", 4);
        Teacher teacher = new Teacher("Mr. Shah", "555-0102", "C#.NET");

        student.PrintContact();          // inherited from Person
        student.PrintCard();             // added by Student
        teacher.PrintContact();
        Console.WriteLine(teacher.Name + " teaches " + teacher.Subject);

        Person person = student;         // a student is a person
        person.PrintContact();
        Console.WriteLine("person refers to a Student: " + (person is Student));
        Console.WriteLine("person refers to a Teacher: " + (person is Teacher));
    }
}
```

```text output
  Person constructor for Asha
  Student constructor for Asha
  Person constructor for Mr. Shah
Asha, phone 555-0101
Asha, semester 4, call 555-0101
Mr. Shah, phone 555-0102
Mr. Shah teaches C#.NET
Asha, phone 555-0101
person refers to a Student: True
person refers to a Teacher: False
```

**Step by step**

1. `base(name, phone)` runs the `Person` constructor before the body of the `Student` constructor.
2. `PrintContact` is written once and used by both derived classes.
3. `PrintCard` may use `Phone` because the property is `protected`. `Main` cannot use it.
4. A `Person` variable can refer to a `Student` object. Through that variable only the members of `Person` can be
   used, although the object is still a student.

## Why this matters in Units 3 to 5

- Your form starts with `public partial class Form1 : Form`. It inherits `Text`, `Show()`, `Close()` and hundreds
  of other members from the class `Form`.
- `Button`, `TextBox` and `Label` all derive from `Control`. This is why one `Control[]` can hold them all
  (see [2.5 Control Array](../Unit-2/2.05_Control_Array.md)).

## Common mistakes

| Mistake | Result |
|---|---|
| No `base(...)` call although the base class has no constructor without parameters | Error CS7036 |
| Using a private member of the base class | Error CS0122 |
| Writing two base classes | Error CS1721 |
| Deriving from a sealed class | Error CS0509 |
| Using inheritance for "has a": `class Car : Engine` | A wrong model; use composition (module S8) |

## Exercises

1. Beginner: Answer with yes or no: is a square a shape, is a classroom a building, is a student a college?
2. Beginner: Derive `Bus` from a class `Vehicle` that has a registration number. Add the number of seats.
3. Intermediate: Add a class `LabAssistant` to the program. Decide which members it adds.
4. Challenge: Remove `: base(name, phone)` from `Student`, read the compiler error and explain it.

## Quick revision

- `class Derived : Base` inherits the members of `Base`.
- Base constructor first, derived constructor second.
- Use inheritance only when "is a" is true.

## Related modules

- Previous: [S4 Static and instance members](S4_Static_and_Instance_Members.md)
- Next: [S6 Polymorphism](S6_Polymorphism.md)

## References

- Microsoft Learn: [Inheritance](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/object-oriented/inheritance)
- Microsoft Learn: [base keyword](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/keywords/base)
