---
title: "Unit 2 Question Bank: Programming in C#.Net Core"
unit: 2
status: draft
containsAnswers: false
---

# Unit 2 Question Bank: Programming in C#.Net Core

> Course 403: C#.NET · Unit 2 · Status: draft · Questions only, no answers

**About these questions.** These are original practice questions written for this course to support the
Unit 2 lecture notes. They are **not** previous-year university examination questions and do not predict
examination papers. Each question is tagged with its official topic code (2.1 to 2.8) and a difficulty. Mark values
are suggestions for practice and should be confirmed by the subject faculty.

Multiple-choice practice questions are in [`mcq.yaml`](mcq.yaml) (88 questions, 11 per topic). The answer keys of
all sections are kept separately for faculty and are not part of the repository.

## A. Short-answer questions (2–3 marks)

1. [2.1] (easy) What is a data type? Give two examples.
2. [2.1] (easy) Differentiate between a value type and a reference type.
3. [2.1] (easy) Why is `decimal` preferred to `double` for money?
4. [2.1] (moderate) What is a nullable value type? Give one example of its use.
5. [2.1] (moderate) Differentiate between implicit and explicit conversion.
6. [2.2] (easy) Define a variable. Write the syntax of a declaration with an initial value.
7. [2.2] (easy) State any four rules for naming variables in C#.
8. [2.2] (moderate) What is the scope of a variable?
9. [2.2] (moderate) What does the keyword `var` do?
10. [2.2] (moderate) Differentiate between a local variable and a field.
11. [2.3] (easy) What is a constant? Write one declaration.
12. [2.3] (moderate) Differentiate between `const` and `readonly`.
13. [2.3] (moderate) What is an enumeration? Give an example.
14. [2.4] (easy) What is an array? What is the index of its first element?
15. [2.4] (moderate) Differentiate between a rectangular array and a jagged array.
16. [2.4] (easy) What do `Length` and `GetLength(0)` return for a two-dimensional array?
17. [2.4] (moderate) When does an `IndexOutOfRangeException` occur?
18. [2.5] (easy) What is a control array?
19. [2.5] (moderate) What is the use of the `sender` parameter in a shared event handler?
20. [2.5] (moderate) What is the purpose of the `Tag` property?
21. [2.5] (easy) Why must a control created in code be added to the `Controls` collection?
22. [2.6] (easy) State two advantages of a `List<T>` over an array.
23. [2.6] (easy) Differentiate between a stack and a queue.
24. [2.6] (moderate) Differentiate between generic and non-generic collections.
25. [2.6] (moderate) What is the use of the method `TryGetValue` of a dictionary?
26. [2.7] (easy) Differentiate between a parameter and an argument.
27. [2.7] (easy) What is method overloading?
28. [2.7] (moderate) Differentiate between `ref` and `out` parameters.
29. [2.8] (easy) Differentiate between `while` and `do-while`.
30. [2.8] (easy) Differentiate between `break` and `continue`.
31. [2.8] (moderate) What is a `foreach` loop? State one limitation.

## B. Descriptive questions (5–7 marks)

1. [2.1] (moderate) Classify the data types of C# with a diagram and explain each group with examples.
2. [2.1] (moderate) Explain type conversion in C#: implicit conversion, casting, `Convert`, `Parse` and
   `TryParse`.
3. [2.1] (challenging) Explain boxing and unboxing with a program. Why do generic collections avoid them?
4. [2.2] (moderate) Explain declaration, initialisation, scope and lifetime of variables with examples.
5. [2.2] (moderate) Explain with diagrams what happens in memory when a value type variable and a reference type
   variable are copied.
6. [2.3] (moderate) Explain constants in C#: literals, `const`, `readonly` and `static readonly`. Compare them
   in a table.
7. [2.3] (moderate) Explain enumerations. Write a program that uses an `enum` with a `switch` statement.
8. [2.4] (moderate) Explain single-dimensional arrays: declaration, initialisation, access and traversal, with a
   program.
9. [2.4] (moderate) Explain two-dimensional arrays. Write a program that reads a 3 x 3 matrix and prints the sum
   of each row.
10. [2.4] (moderate) Explain jagged arrays with a diagram and a program.
11. [2.4] (easy) Explain any six members of the `Array` class or of an array object with examples.
12. [2.5] (moderate) What is a control array? Explain how it is created in C# when the language has no special
   feature for it.
13. [2.5] (moderate) Write and explain the code of a form that creates ten digit buttons in a loop and shows the
   clicked digit in a text box.
14. [2.5] (challenging) Compare one shared event handler with a separate handler for each control. Discuss the
   mistake of using the loop variable inside a lambda.
15. [2.6] (moderate) Explain the generic collections `List<T>`, `Dictionary<TKey, TValue>`, `Stack<T>` and
   `Queue<T>` with their main methods.
16. [2.6] (moderate) Compare arrays and collections. How do you choose a suitable collection for a problem?
17. [2.6] (moderate) Compare `ArrayList` and `Hashtable` with their generic replacements. Why are the generic
   classes preferred?
18. [2.6] (easy) Explain the operations of `List<T>`: adding, inserting, removing, searching and sorting, with a
   program.
19. [2.7] (moderate) Explain the ways of passing arguments to a method in C# with a program.
20. [2.7] (moderate) Explain method overloading with a program. What is not enough to overload a method?
21. [2.7] (moderate) Explain optional parameters, named arguments and `params` with examples.
22. [2.7] (moderate) What is recursion? Explain the factorial method with a diagram of the calls.
23. [2.8] (easy) Explain the selection statements of C# with syntax, flowchart and examples.
24. [2.8] (easy) Explain the looping statements of C# with syntax and examples.
25. [2.8] (moderate) Explain the jump statements `break`, `continue` and `return` with one program each.

## C. Programming questions

These programs are different from the solved practice programs in
`3_Projects_Presentations/Practical_Programs/Unit-2/`.

1. [2.1] (easy) Read the number of seconds and print it as hours, minutes and seconds. Example: 3725 gives 1 h 2
   min 5 s.
2. [2.1] (easy) Read a character and print its Unicode value, the next character and whether it is a letter or a
   digit.
3. [2.1] (moderate) Read the weight and height of a person as `double` values with checks and print the body
   mass index with two decimal places.
4. [2.2] (easy) Read three numbers into three variables and rotate their values: the first gets the second, the
   second gets the third, the third gets the first.
5. [2.2] (moderate) Write a program with a block inside `Main` that shows which variables can be used inside and
   outside the block.
6. [2.3] (moderate) Declare constants for the tax rate and the service charge. Read the price of a meal and
   print a bill.
7. [2.3] (moderate) Declare an `enum` for the four seasons or three terms of a year. Read a month number and
   print the matching member.
8. [2.4] (moderate) Read ten numbers into an array and count the positive, negative and zero values.
9. [2.4] (moderate) Read an array of marks and create a second array that contains only the marks of 35 and
   more.
10. [2.4] (moderate) Read a 3 x 3 matrix and check whether it is symmetric.
11. [2.4] (challenging) Rotate the elements of an array to the right by `k` positions.
12. [2.5] (moderate) Create a form with twelve check boxes for the months, made in a loop. A button shows how
   many are checked.
13. [2.5] (challenging) Create a form with five text boxes in an array and a label that always shows the sum of
   the valid numbers.
14. [2.6] (moderate) Store the names and prices of products in a dictionary. Print the products that cost more
   than a price typed by the user.
15. [2.6] (moderate) Read words until the user types an empty line. Print them in reverse order with a stack.
16. [2.6] (challenging) Read two lists of roll numbers and print the numbers that occur in both lists, without
   duplicates.
17. [2.7] (moderate) Write a method `bool IsPerfect(int n)` that tests whether a number equals the sum of its
   proper divisors. Use it to print all such numbers up to 1000.
18. [2.7] (moderate) Write a method with two `out` parameters that returns the smallest and the largest element
   of an array.
19. [2.8] (easy) Print the sum of all even numbers and the sum of all odd numbers from 1 to `n`.
20. [2.8] (moderate) Write a number guessing game: the program chooses a number from 1 to 100 and answers too
   small, too large or correct, and counts the attempts.
21. [2.8] (moderate) Convert a decimal number to binary without using a library method for the conversion.

## D. Multiple-choice questions

See [`mcq.yaml`](mcq.yaml). The review build of the website offers them as a self-assessment quiz.

## E. Output prediction

Write the exact output. The statements are placed inside `Main` of a console program; a method or `enum` below them
belongs to the same program.

### E1 [2.1] (easy)

```csharp title="E1"
int a = 17, b = 5;
Console.WriteLine(a / b);
Console.WriteLine(a % b);
Console.WriteLine((double)a / b);
```

### E2 [2.1] (moderate)

```csharp title="E2"
string text = "25";
Console.WriteLine(text + 5);
Console.WriteLine(int.Parse(text) + 5);
Console.WriteLine((int)99.99 + " " + Convert.ToInt32(99.99));
```

### E3 [2.2] (easy)

```csharp title="E3"
int first = 3;
int second = 8;
first = second;
second = first;
Console.WriteLine(first + " " + second);
```

### E4 [2.2] (moderate)

```csharp title="E4"
int x = 10;
{
    int y = x * 2;
    x = y + 1;
}
Console.WriteLine(x);
```

### E5 [2.3] (moderate)

```csharp title="E5"
const int Rows = 3;
const int Columns = Rows + 1;
Console.WriteLine(Rows * Columns);
Console.WriteLine(Level.High);
Console.WriteLine((int)Level.High);

enum Level { Low, Medium = 5, High }
```

### E6 [2.4] (moderate)

```csharp title="E6"
int[] n = { 5, 10, 15, 20 };
int sum = 0;
for (int i = 0; i < n.Length; i += 2)
{
    sum += n[i];
}
Console.WriteLine(sum);
Console.WriteLine(Array.IndexOf(n, 15));
Console.WriteLine(Array.IndexOf(n, 7));
```

### E7 [2.4] (moderate)

```csharp title="E7"
int[,] m = { { 1, 2, 3 }, { 4, 5, 6 }, { 7, 8, 9 } };
int sum = 0;
for (int i = 0; i < 3; i++)
{
    sum += m[i, i];
    Console.Write(m[i, 2 - i] + " ");
}
Console.WriteLine();
Console.WriteLine(sum);
```

### E8 [2.4] (challenging)

```csharp title="E8"
int[] a = { 1, 2, 3 };
int[] b = (int[])a.Clone();
int[] c = a;
a[0] = 100;
Console.WriteLine(b[0] + " " + c[0]);
```

### E9 [2.6] (moderate)

```csharp title="E9"
Dictionary<char, int> count = new Dictionary<char, int>();
foreach (char letter in "banana")
{
    if (count.ContainsKey(letter)) count[letter]++;
    else count[letter] = 1;
}
Console.WriteLine(count['a'] + " " + count['n'] + " " + count.Count);
```

### E10 [2.6] (moderate)

```csharp title="E10"
Stack<int> s = new Stack<int>();
Queue<int> q = new Queue<int>();
for (int i = 1; i <= 3; i++)
{
    s.Push(i);
    q.Enqueue(i);
}
while (s.Count > 0)
{
    Console.WriteLine(s.Pop() + " " + q.Dequeue());
}
```

### E11 [2.7] (moderate)

```csharp title="E11"
int x = 1, y = 2;
Work(x, ref y, out int z);
Console.WriteLine(x + " " + y + " " + z);

static void Work(int a, ref int b, out int c)
{
    a++;
    b++;
    c = a + b;
}
```

### E12 [2.7] (challenging)

```csharp title="E12"
Count(3);

static void Count(int n)
{
    if (n == 0) return;
    Console.Write(n + " ");
    Count(n - 1);
    Console.Write(n + " ");
}
```

### E13 [2.8] (easy)

```csharp title="E13"
for (int i = 1; i <= 4; i++)
{
    for (int j = 1; j <= i; j++)
    {
        Console.Write(j);
    }
    Console.WriteLine();
}
```

### E14 [2.8] (moderate)

```csharp title="E14"
int n = 4820;
int r = 0;
while (n > 0)
{
    r = r * 10 + n % 10;
    n /= 10;
}
Console.WriteLine(r);
```

### E15 [2.8] (moderate)

```csharp title="E15"
for (int i = 1; i <= 9; i++)
{
    if (i % 2 == 0) continue;
    if (i > 6) break;
    Console.Write(i * i + " ");
}
```

## F. Debugging

Find the mistake, explain it and write the corrected statement.

### F1 [2.1] (easy)

The program should print the average 81.67, but it prints 81.00.

```csharp title="F1"
int total = 245;
int count = 3;
double average = total / count;
Console.WriteLine(average.ToString("0.00"));
```

### F2 [2.2] (easy)

The program should print the sum 6, but it does not compile.

```csharp title="F2"
for (int i = 1; i <= 3; i++)
{
    int sum = 0;
    sum += i;
}
Console.WriteLine(sum);
```

### F3 [2.3] (easy)

The program should print the price with the new rate of 12 percent, but it does not compile.

```csharp title="F3"
const decimal Rate = 0.18m;
Rate = 0.12m;
Console.WriteLine(1000 + 1000 * Rate);
```

### F4 [2.4] (easy)

The program should print the sum 60, but it stops with an exception.

```csharp title="F4"
int[] marks = { 10, 20, 30 };
int sum = 0;
for (int i = 0; i <= marks.Length; i++)
{
    sum += marks[i];
}
Console.WriteLine(sum);
```

### F5 [2.4] (moderate)

The program should print the highest temperature, -2, but it prints 0.

```csharp title="F5"
int[] temperatures = { -5, -2, -9 };
int highest = 0;
foreach (int t in temperatures)
{
    if (t > highest) highest = t;
}
Console.WriteLine(highest);
```

### F6 [2.5] (moderate)

Windows Forms code.

The code should create three buttons with the texts 1 to 3, but it stops with an exception.

```csharp title="F6"
Button[] buttons = new Button[3];
for (int i = 0; i < buttons.Length; i++)
{
    buttons[i].Text = (i + 1).ToString();
}
Console.WriteLine(buttons[2].Text);
```

### F7 [2.6] (easy)

The program should print "Not found" for a missing name, but it stops with an exception.

```csharp title="F7"
Dictionary<string, string> phones = new Dictionary<string, string>();
phones["Asha"] = "555-0101";
Console.WriteLine(phones["Ravi"]);
```

### F8 [2.6] (moderate)

The program should remove all zeros and print 4,7, but it stops with an exception.

```csharp title="F8"
List<int> list = new List<int> { 4, 0, 0, 7 };
foreach (int n in list)
{
    if (n == 0) list.Remove(n);
}
Console.WriteLine(string.Join(",", list));
```

### F9 [2.7] (moderate)

The method should swap two numbers, so the program should print 8 3. It prints 3 8.

```csharp title="F9"
int a = 3, b = 8;
Swap(a, b);
Console.WriteLine(a + " " + b);

static void Swap(int x, int y)
{
    int t = x;
    x = y;
    y = t;
}
```

### F10 [2.8] (moderate)

The program should print "Fail" for 20 marks, but it prints "Pass".

```csharp title="F10"
int marks = 20;
string result = "Fail";
if (marks >= 35);
{
    result = "Pass";
}
Console.WriteLine(result);
```
