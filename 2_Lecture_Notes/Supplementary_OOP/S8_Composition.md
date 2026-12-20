---
id: oop-08
code: S8
title: Composition
description: Building a class from other objects, the has-a relationship, delegating work to a part, lists of objects, and choosing composition or inheritance.
supplementary: true
status: approved
estimatedMinutes: 25
codeVerification: verified-compat
authors: ["AI-assisted draft (Claude), prepared for faculty review"]
reviewedBy: "Asst. Prof. Hitesh P. Patel"
reviewedOn: 2026-12-20
updated: 2026-12-12
---

# S8 Composition

> Course 403: C#.NET · Supplementary module S8 · Supports CO1 · Not an official syllabus topic · Status: draft

## Learning objectives

After this module you will be able to:

- build a class that contains other objects;
- pass work on to the objects it contains;
- decide between "is a" and "has a".

## Prerequisites

- [S5 Inheritance](S5_Inheritance.md) and `List<T>` in [2.6 Collections](../Unit-2/2.06_Collections.md).

## Introduction

Useful programs consist of several classes that work together. An invoice is not a kind of customer and not a kind
of product. An invoice **has** a customer and **has** a list of lines.

> **Everyday analogy:** A computer is put together from a screen, a keyboard and a memory unit. Each part does its
> own job, and a faulty part can be replaced.

> **Remember:** **Composition** means that an object contains other objects and uses them to do its work. It models
> a "has a" relationship.

| Question | Use |
|---|---|
| Is a student a person? Yes. | Inheritance |
| Is an invoice a customer? No. Does it have a customer? Yes. | Composition |
| Do I only want to reuse some code of the other class? | Composition |

![An invoice object refers to one customer and a list of line objects](diagrams/s8-composition.svg "Figure S8: An invoice has a customer and a list of lines")

### Program: an invoice

This is a **complete program** (Console App).

```csharp title="Program.cs" verify
using System;
using System.Collections.Generic;

class Customer
{
    public string Name { get; }

    public Customer(string name)
    {
        Name = name;
    }
}

class InvoiceLine
{
    public string Product { get; }
    public int Quantity { get; }
    public decimal Price { get; }

    public InvoiceLine(string product, int quantity, decimal price)
    {
        Product = product;
        Quantity = quantity;
        Price = price;
    }

    public decimal Amount()
    {
        return Quantity * Price;
    }
}

class Invoice
{
    private readonly Customer _customer;                              // has one customer
    private readonly List<InvoiceLine> _lines = new List<InvoiceLine>();   // has many lines

    public Invoice(Customer customer)
    {
        _customer = customer;
    }

    public void Add(string product, int quantity, decimal price)
    {
        _lines.Add(new InvoiceLine(product, quantity, price));
    }

    public decimal Total()
    {
        decimal total = 0;
        foreach (InvoiceLine line in _lines)
        {
            total += line.Amount();                                   // each line does its own part
        }
        return total;
    }

    public void Print()
    {
        Console.WriteLine("Invoice for " + _customer.Name);
        foreach (InvoiceLine line in _lines)
        {
            Console.WriteLine("  {0,-10} {1,3} x {2,6} = {3,7}", line.Product, line.Quantity, line.Price, line.Amount());
        }
        Console.WriteLine("  Total: " + Total());
    }
}

class Program
{
    static void Main(string[] args)
    {
        Invoice invoice = new Invoice(new Customer("Asha"));
        invoice.Add("Notebook", 3, 45);
        invoice.Add("Pen", 10, 8);
        invoice.Add("Calculator", 1, 550);
        invoice.Print();
    }
}
```

```text output
Invoice for Asha
  Notebook     3 x     45 =     135
  Pen         10 x      8 =      80
  Calculator   1 x    550 =     550
  Total: 765
```

**Step by step**

1. `Invoice` stores references to one `Customer` object and one list.
2. `_lines` is private. Other code adds a line only with `Add`, so the invoice stays in control of its data.
3. `InvoiceLine` calculates its own amount. `Invoice` only adds the results.
4. No class derives from another. The classes work together through method calls.

## Why this matters in Units 3 to 5

- A **form** contains a `Controls` collection: the buttons and text boxes are parts of the form.
- In ADO.NET, a `DataSet` contains tables, a table contains rows and columns. This is composition too.

## Common mistakes

| Mistake | Result |
|---|---|
| Forgetting to create the list: `private List<InvoiceLine> _lines;` | `NullReferenceException` on the first `Add` |
| Deriving `Invoice` from `List<InvoiceLine>` to reuse its methods | Outside code can remove or clear lines without any check |
| One large class that does everything | Hard to test, read and change |

## Exercises

1. Beginner: Sort into "is a" and "has a": car and engine; cat and animal; library and book; manager and employee.
2. Intermediate: Add a discount in percent to `Invoice` and show it in `Print`.
3. Intermediate: Write a class `Library` that has a list of `Book` objects and a method `Find(string title)`.
4. Challenge: Write a class `Course` that has a teacher and a list of students, and prints the students who passed.

## Quick revision

- Composition: an object has other objects.
- Give each class one clear job and let it do that job itself.
- Prefer composition when "is a" is not true.

## Related modules

- Previous: [S7 Abstract classes and interfaces](S7_Abstract_Classes_and_Interfaces.md)
- Next: [S9 Introduction to exception handling](S9_Introduction_to_Exception_Handling.md)

## References

- Microsoft Learn: [Object-oriented programming](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/tutorials/oop)
- Microsoft Learn: [List&lt;T&gt; class](https://learn.microsoft.com/en-us/dotnet/api/system.collections.generic.list-1)
