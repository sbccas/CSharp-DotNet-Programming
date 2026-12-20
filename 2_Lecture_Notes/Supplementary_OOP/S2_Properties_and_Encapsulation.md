---
id: oop-02
code: S2
title: Properties and encapsulation
description: Access modifiers, private fields, properties with get and set, automatic and read-only properties, and how encapsulation protects the data of an object.
supplementary: true
status: approved
estimatedMinutes: 30
codeVerification: verified-compat
authors: ["AI-assisted draft (Claude), prepared for faculty review"]
reviewedBy: "Asst. Prof. Hitesh P. Patel"
reviewedOn: 2026-12-20
updated: 2026-12-12
---

# S2 Properties and encapsulation

> Course 403: C#.NET · Supplementary module S2 · Supports CO1 · Not an official syllabus topic · Status: draft

## Learning objectives

After this module you will be able to:

- choose between `public`, `private`, `protected` and `internal`;
- write properties with `get` and `set` accessors;
- use automatic, read-only and calculated properties;
- explain encapsulation with an example.

## Prerequisites

- [S1 Classes and objects](S1_Classes_and_Objects.md).

## Introduction

If the balance of a bank account is a public field, any statement in the program can set it to a wrong value. The
class should decide which changes are allowed.

> **Everyday analogy:** A bank customer does not open the cash drawer. The customer gives a request at the counter,
> and the cashier checks it before touching the cash.

> **Remember:** **Encapsulation** means keeping the data of an object private and allowing access only through
> members that keep the data valid.

## Access modifiers

| Modifier | The member can be used |
|---|---|
| `private` | only inside the same class (the default for class members) |
| `protected` | inside the same class and its derived classes |
| `internal` | anywhere in the same assembly (project) |
| `public` | from any code that can use the class |

C# also has the combinations `protected internal` and `private protected`, which are rarely needed in this course.

## Properties

A **property** looks like a field to the caller but runs code. The `get` accessor returns a value. The `set`
accessor receives the new value in the keyword `value`.

```csharp title="Kinds of properties (fragment)"
private int _marks;                       // backing field

public int Marks                          // full property with a check
{
    get { return _marks; }
    set { _marks = value < 0 ? 0 : value; }
}

public string City { get; set; } = "";    // automatic property
public int RollNumber { get; }            // read-only: assigned only in a constructor
public bool HasPassed => Marks >= 35;     // calculated each time it is read
```

![Code outside the class reaches the private balance only through public members](diagrams/s2-encapsulation.svg "Figure S2: The class checks every request before its private data changes")

### Program: an account that protects its balance

This is a **complete program** (Console App).

```csharp title="Program.cs" verify
using System;

class Account
{
    private decimal _balance;

    public string Owner { get; set; } = "";

    public decimal Balance
    {
        get { return _balance; }
    }

    public bool Deposit(decimal amount)
    {
        if (amount <= 0)
        {
            return false;
        }
        _balance += amount;
        return true;
    }

    public bool Withdraw(decimal amount)
    {
        if (amount <= 0 || amount > _balance)
        {
            return false;
        }
        _balance -= amount;
        return true;
    }
}

class Program
{
    static void Main(string[] args)
    {
        Account account = new Account();
        account.Owner = "Asha";

        Console.WriteLine("Deposit 1000: " + account.Deposit(1000));
        Console.WriteLine("Deposit -50: " + account.Deposit(-50));
        Console.WriteLine("Withdraw 300: " + account.Withdraw(300));
        Console.WriteLine("Withdraw 5000: " + account.Withdraw(5000));
        Console.WriteLine(account.Owner + " has Rs. " + account.Balance);

        // account.Balance = 999999;    does not compile: the property has no set accessor
        // account._balance = 999999;   does not compile: the field is private
    }
}
```

```text output
Deposit 1000: True
Deposit -50: False
Withdraw 300: True
Withdraw 5000: False
Asha has Rs. 700
```

**Step by step**

1. `_balance` is private, so only the methods of `Account` can change it.
2. `Deposit` and `Withdraw` check the amount first and report the result with a `bool`.
3. `Balance` has only a `get` accessor. Other code can read the balance but cannot assign it.
4. The balance can therefore never become negative, whatever `Main` does.

## Why this matters in Units 3 to 5

- The **Properties window** of Visual Studio lists properties of a control, such as `Text`, `Enabled` and
  `BackColor`. Setting `label1.Text` runs a `set` accessor, which also makes the label redraw itself.
- In **ADO.NET**, `ConnectionString` is a property of a connection object.

## Common mistakes

| Mistake | Result |
|---|---|
| Using a private member from another class | Error CS0122 |
| Assigning a property that has no `set` accessor | Error CS0200 |
| Assigning a property with a `private set` from outside | Error CS0272 |
| Writing `get { return Marks; }` inside the property `Marks` | The property calls itself until the stack overflows |

## Exercises

1. Beginner: Add a property `Percentage` that can only be read and is calculated from `Marks`.
2. Intermediate: Write a class `Temperature` with a property `Celsius` that rejects values below -273.15, and a
   calculated property `Fahrenheit`.
3. Intermediate: Explain why `Withdraw` returns a `bool` instead of printing a message.
4. Challenge: Add a method `Transfer(Account to, decimal amount)` that uses `Withdraw` and `Deposit`.

## Quick revision

- Fields are normally private; properties and methods form the public part of a class.
- A `set` accessor receives the new value in `value`.
- Encapsulation keeps the checks in one place, inside the class.

## Related modules

- Previous: [S1 Classes and objects](S1_Classes_and_Objects.md)
- Next: [S3 Constructors](S3_Constructors.md)

## References

- Microsoft Learn: [Properties](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/properties)
- Microsoft Learn: [Access modifiers](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/access-modifiers)
