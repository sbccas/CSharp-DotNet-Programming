---
group: cheat-sheets
order: 6
title: OOP fundamentals
summary: Supplementary object-oriented programming quick reference.
units: [2]
---

# OOP fundamentals (supplementary)

This is supplementary material and not a separate official syllabus topic.

```csharp
class Person
{
    public string Name { get; }
    public Person(string name) => Name = name;
    public virtual string Describe() => Name;
}

class Student : Person
{
    public Student(string name, int roll) : base(name) => Roll = roll;
    public int Roll { get; }
    public override string Describe() => $"{Roll} {Name}";
}

interface IPrintable { void Print(); }
```

| Idea | Meaning |
|---|---|
| Encapsulation | Keep data private; expose properties and methods |
| Inheritance | A class reuses and extends another |
| Polymorphism | One call, behaviour chosen by the real object |
| Abstraction | Show what, hide how (`abstract`, `interface`) |
