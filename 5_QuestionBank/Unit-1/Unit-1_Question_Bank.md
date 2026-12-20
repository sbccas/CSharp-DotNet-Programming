---
title: "Unit 1 Question Bank: C#.NET and the .NET Core"
unit: 1
status: draft
containsAnswers: false
---

# Unit 1 Question Bank: C#.NET and the .NET Core

> Course 403: C#.NET · Unit 1 · Status: draft · Questions only, no answers

**About these questions.** These are original practice questions written for this course to support the
Unit 1 lecture notes. They are **not** previous-year university examination questions and do not predict
examination papers. Each question is tagged with its official topic code (1.1–1.11). Mark values are
suggestions for practice and should be confirmed by the subject faculty.

Multiple-choice practice questions are in [`mcq.yaml`](mcq.yaml) (44 questions, 4 per topic). Their answer key is
kept separately for faculty and is not part of the repository.

## A. Short-answer questions (2–3 marks)

1. [1.1] Define .NET Core. What is its current name?
2. [1.1] What is the difference between an LTS and an STS release of .NET?
3. [1.1] Differentiate between the .NET SDK and the .NET runtime.
4. [1.2] What is an application model? Give two examples.
5. [1.2] What is the Base Class Library (BCL)?
6. [1.2] What is CoreCLR?
7. [1.3] Define managed code and unmanaged code.
8. [1.3] What is the role of the JIT compiler?
9. [1.3] What is garbage collection?
10. [1.4] What is the CTS? Name its two main kinds of types.
11. [1.4] What is boxing? Give an example.
12. [1.4] Give the CTS type names for `int`, `double`, `bool` and `string`.
13. [1.5] What is the CLS? How is it related to the CTS?
14. [1.5] Give two examples of features that are not CLS-compliant.
15. [1.6] What is MSIL? Why is it also called CIL?
16. [1.6] What is meant by "two-step compilation" in .NET?
17. [1.7] What is an assembly?
18. [1.7] What is an assembly manifest?
19. [1.7] What is metadata in an assembly?
20. [1.8] What is a namespace? Why is it used?
21. [1.8] What is a fully qualified name? Give an example.
22. [1.9] What is a class library?
23. [1.9] What is a project reference?
24. [1.10] What is an IDE?
25. [1.10] What is IntelliSense?
26. [1.10] Differentiate between F10 and F11 while debugging in Visual Studio.
27. [1.11] What is `appsettings.json`?
28. [1.11] What does the key `"College:Name"` mean in .NET configuration?

## B. Descriptive questions (5–7 marks)

1. [1.1] Explain .NET Core and list its main features.
2. [1.1] Describe the evolution from the .NET Framework to modern .NET with a timeline.
3. [1.2] Draw and explain the architecture of .NET Core.
4. [1.3] What is the CLR? Explain the managed execution process with a diagram.
5. [1.3] Explain any five services provided by the CLR.
6. [1.4] Explain the Common Type System with a diagram of value types and reference types.
7. [1.5] Explain the Common Language Specification with examples of compliant and non-compliant code.
8. [1.6] Explain MSIL and the role of the JIT compiler. State the advantages of an intermediate language.
9. [1.7] What is an assembly? Explain its structure with a neat diagram.
10. [1.8] Explain namespaces: declaration, `using` directive, alias and nesting, with an example.
11. [1.9] Explain the steps to create a class library and use it in a console application.
12. [1.10] Explain the main windows and features of the Visual Studio IDE.
13. [1.11] Explain how a console application reads settings from `appsettings.json`, with code.

## C. Conceptual questions

1. [1.1] Why was the number 4 skipped when .NET Core was renamed .NET 5?
2. [1.2] Why can one compiled assembly run on both Windows and Linux?
3. [1.3] Why is it not possible to predict exactly when the garbage collector will free an object?
4. [1.3] Why does the CLR, not the C# compiler, detect an invalid array index such as `marks[5]`?
5. [1.4] Is it correct to say "value types are always stored on the stack"? Explain.
6. [1.5] Why do CLS rules apply only to public and protected members?
7. [1.6] If .NET programs are first compiled to IL, are they interpreted at run time? Explain.
8. [1.7] Why does `typeof(string).Assembly` report `System.Private.CoreLib` when the compiler refers to
   `System.Runtime`?
9. [1.8] Does `using System;` add a reference to an assembly? Explain.
10. [1.9] Why must classes in a library usually be declared `public`?
11. [1.10] Why does a project created from the default Console App template not show a `Main` method?
12. [1.11] Why should passwords not be stored in `appsettings.json`?

## D. Comparison questions

1. [1.1] .NET Framework vs .NET Core / modern .NET (any five points).
2. [1.1] LTS vs STS releases.
3. [1.2] Framework-dependent vs self-contained deployment.
4. [1.3] Managed code vs unmanaged code.
5. [1.4] Value types vs reference types.
6. [1.5] CTS vs CLS.
7. [1.6] Source code vs IL vs native code.
8. [1.7] Private assemblies vs shared assemblies (.NET Framework and modern .NET).
9. [1.8] Namespace vs assembly.
10. [1.9] Class library vs console application.
11. [1.10] Debug vs Release configuration; solution vs project.
12. [1.11] `appsettings.json` vs `App.config`.

## E. Application and programming questions

1. [1.1] Write a console program that prints the name of the .NET runtime and whether it is running on Windows.
2. [1.3] Write a program that catches `IndexOutOfRangeException` and `DivideByZeroException` and prints a
   friendly message for each.
3. [1.4] Write a program that demonstrates the difference between copying a `struct` and copying a `class`
   object.
4. [1.4] Write a program that prints the CTS type names of five C# built-in types using `typeof`.
5. [1.5] Write a class with one CLS-compliant and one non-compliant public method. Mark the assembly
   `[assembly: CLSCompliant(true)]` and record the compiler warning.
6. [1.7] Write a program that prints the name and version of its own assembly and the assembly that contains
   `Console`.
7. [1.8] Create two classes named `Book` in two namespaces and use both in one program with an alias.
8. [1.9] Create a class library `College.Fees` with a public class `FeeCalculator` and use it from a console app.
9. [1.11] Create `appsettings.json` with a section `Exam` (`Subject`, `MaxMarks`, `PassingMarks`) and write a
   console program that prints the values.

## F. Viva questions

1. [1.1] Which .NET version is LTS today, and until when is it supported?
2. [1.1] Is .NET open source? Under which licence?
3. [1.2] Name two Windows-only application models.
4. [1.2] What does the `dotnet` command do?
5. [1.3] What are the three GC generations?
6. [1.3] What is tiered compilation?
7. [1.4] What is the base class of all value types?
8. [1.4] Is `string` a value type or a reference type?
9. [1.5] Is `byte` CLS-compliant? Is `sbyte`?
10. [1.5] Which attribute turns on CLS checks?
11. [1.6] Name one tool that can display the IL of an assembly.
12. [1.6] What does the IL instruction `ret` do?
13. [1.7] What is the role of `StudentApp.runtimeconfig.json`?
14. [1.7] Does modern .NET have a GAC?
15. [1.8] What is a file-scoped namespace?
16. [1.8] What are implicit usings?
17. [1.9] What is the default access level of a top-level class?
18. [1.9] When would you target `netstandard2.0`?
19. [1.10] Which key opens the Properties window?
20. [1.10] What is the difference between Visual Studio and Visual Studio Code?
21. [1.11] What does `GetSection("Lab")` return?
22. [1.11] What is the purpose of "Copy to Output Directory" for `appsettings.json`?
