---
title: "Unit 3 Question Bank: WinForms Standard Controls with Properties, Events and Methods"
unit: 3
status: approved
reviewedOn: 2026-12-20
reviewedBy: "Asst. Prof. Hitesh P. Patel"
containsAnswers: false
---

# Unit 3 Question Bank: WinForms Standard Controls with Properties, Events and Methods

> Course 403: C#.NET · Unit 3 · Status: draft · Questions only, no answers

**About these questions.** These are original practice questions written for this course to support the
Unit 3 lecture notes. They are **not** previous-year university examination questions and do not predict
examination papers. Each question is tagged with its official topic code and a difficulty. Mark values are
suggestions for practice and should be confirmed by the subject faculty.

## A. Short-answer questions (2–3 marks)

1. [3.1] (easy) Which class is the base class of a Windows Form in code?
2. [3.1] (moderate) Differentiate between the `Load` and `Shown` events of a form.
3. [3.2] (easy) Which properties make a TextBox accept several lines and show a vertical scroll bar?
4. [3.2] (easy) What is the use of the `PasswordChar` property?
5. [3.3] (easy) How does `AutoSize` affect a Label?
6. [3.4] (easy) What is the `AcceptButton` property of a form?
7. [3.5] (moderate) Differentiate between `SelectedIndex` and `SelectedItem` of a ListBox.
8. [3.5] (easy) Name the ListBox method that removes every item.
9. [3.6] (easy) What does `DropDownStyle = DropDownList` change in a ComboBox?
10. [3.7] (moderate) What is a three-state CheckBox?
11. [3.8] (easy) What does `SizeMode = Zoom` do in a PictureBox?
12. [3.8] (moderate) Why should an image be disposed when it is replaced?
13. [3.9] (easy) How are radio buttons grouped?
14. [3.10] (easy) Which event of a LinkLabel is raised when its link is clicked?
15. [3.11] (moderate) Why is the largest value a user can reach on a ScrollBar smaller than `Maximum`?
16. [3.11] (easy) Differentiate between the `Scroll` and `ValueChanged` events.
17. [3.12] (easy) What is the unit of the `Interval` property of a Timer?
18. [3.12] (moderate) Why is `System.Windows.Forms.Timer` safe for updating controls?
19. [3.13] (easy) What is the use of a Panel?
20. [3.14] (moderate) What is needed for columns to be visible in a ListView?
21. [3.15] (easy) Which property of a TreeNode holds its child nodes?
22. [3.16] (moderate) What replaced the classic ToolBar control in modern .NET Windows Forms?
23. [3.17] (moderate) What replaced the StatusBar control, and what is placed inside it?
24. [3.18] (easy) From which class does a user control normally derive?
25. [3.18] (moderate) Why does a user control expose its own properties and events?
26. [3.19] (easy) What type does `MessageBox.Show` return?
27. [3.19] (moderate) How can an InputBox be obtained in C#?
28. [3.19] (moderate) Name any three members of the `MessageBoxButtons` enumeration.
29. [3.1] (easy) Which method shows a form as a modal dialog?
30. [3.4] (moderate) What does `PerformClick` do?

## B. Descriptive questions (5–7 marks)

1. [3.1] (moderate) Explain the life cycle of a Windows Form with its events in order.
2. [3.1] (moderate) Explain any six properties of a Form with their effect.
3. [3.2] (moderate) Explain the TextBox control with properties, methods and events, and describe input validation.
4. [3.3] (easy) Compare Label and LinkLabel.
5. [3.4] (moderate) Explain the Button control and keyboard support through mnemonics, AcceptButton and CancelButton.
6. [3.5] (moderate) Explain the ListBox control: adding, removing, selection modes and events.
7. [3.6] (moderate) Compare ListBox and ComboBox with a suitable program.
8. [3.7] (moderate) Compare CheckBox and RadioButton and explain their events.
9. [3.8] (moderate) Explain the PictureBox control and safe loading of images.
10. [3.9] (moderate) Explain how independent groups of radio buttons are made and read.
11. [3.10] (easy) Explain the LinkLabel control and how a web page is opened safely.
12. [3.11] (moderate) Explain HScrollBar and VScrollBar with the relation between Minimum, Maximum, SmallChange and LargeChange.
13. [3.12] (moderate) Explain the Timer component with a digital clock or stopwatch.
14. [3.13] (easy) Explain the Panel control, docking and anchoring inside it.
15. [3.14] (moderate) Explain the ListView control with its views and the addition of rows and sub-items.
16. [3.15] (moderate) Explain the TreeView control with nodes, expansion and selection events.
17. [3.16] (moderate) Explain toolbars in Windows Forms, distinguishing ToolBar and ToolStrip.
18. [3.17] (moderate) Explain status bars in Windows Forms, distinguishing StatusBar and StatusStrip.
19. [3.18] (challenging) Explain the steps to create and use a user control with its own property and event.
20. [3.19] (moderate) Explain the MessageBox class with all parameters of the commonly used Show overload.
21. [3.1] (challenging) Explain the difference between designer-generated code and handwritten code in a form.
22. [3.2] (moderate) Explain the order of the events KeyDown, KeyPress, TextChanged and KeyUp.
23. [3.5] (challenging) Explain data shown in a ListBox from a list of objects.
24. [3.12] (challenging) Explain why a long loop in a button handler freezes the form and how a Timer helps.
25. [3.4] (easy) Explain event handlers and how one handler can serve several buttons.

## C. Programming and application-design questions

1. [3.1] (easy) Design a form that asks for confirmation before it closes.
2. [3.2] (easy) Design a form that converts typed text to upper case as the user types, without moving the cursor to the start.
3. [3.2] (moderate) Write a login-practice form with a masked password and a limit of three attempts.
4. [3.3] (easy) Show the number of characters typed in a box in a Label.
5. [3.4] (easy) Build a form with four buttons that share one Click handler to do arithmetic.
6. [3.5] (moderate) Design a to-do list with Add, Remove and Clear, disallowing empty and duplicate items.
7. [3.5] (moderate) Move selected items between two ListBox controls.
8. [3.6] (moderate) Fill a second ComboBox according to the choice in the first (course and subjects).
9. [3.7] (moderate) Calculate the bill of a canteen order chosen with check boxes.
10. [3.8] (moderate) Create an image viewer with Previous and Next buttons for a set of generated pictures.
11. [3.9] (easy) Make a temperature converter whose direction is chosen with radio buttons.
12. [3.11] (moderate) Make a colour mixer with three horizontal scroll bars.
13. [3.12] (moderate) Design a countdown timer with Start, Pause and Reset.
14. [3.14] (moderate) Display student records in a ListView with a total row count and delete support.
15. [3.15] (challenging) Show a department and course hierarchy in a TreeView and add a course under the selected department.
16. [3.16] (moderate) Add a ToolStrip with Bold and Italic buttons that change the font of a box.
17. [3.17] (moderate) Show the current time and the character count in a StatusStrip.
18. [3.18] (challenging) Create a user control for entering marks with validation and use it three times.
19. [3.19] (moderate) Write a program that asks for a name with an input dialog of your own and greets the user.
20. [3.1] (challenging) Design a two-form application where the second form returns a value to the first.

## D. Multiple-choice questions

See `mcq.yaml`: 95 questions covering every official Unit 3 topic.

## E. Event-flow and behaviour prediction

Write what each program prints and explain the order of the events.

### E1 [3.2] (easy)

Windows Forms code (top-level statements). What does it print?

```csharp title="E1"
int changes = 0;
var box = new TextBox();
box.TextChanged += (s, e) => changes++;
box.Text = "C";
box.Text = "C#";
box.Text = "C#";
Console.WriteLine(changes);
```

### E2 [3.7] (easy)

Windows Forms code (top-level statements). What does it print?

```csharp title="E2"
var box = new CheckBox();
box.CheckedChanged += (s, e) => Console.WriteLine($"changed to {box.Checked}");
box.Checked = true;
box.Checked = true;
box.Checked = false;
```

### E3 [3.7] (moderate)

Windows Forms code (top-level statements). What does it print?

```csharp title="E3"
var box = new CheckBox { ThreeState = true };
box.CheckedChanged += (s, e) => Console.WriteLine("CheckedChanged");
box.CheckStateChanged += (s, e) => Console.WriteLine($"CheckStateChanged {box.CheckState}");
box.CheckState = CheckState.Checked;
box.CheckState = CheckState.Indeterminate;
Console.WriteLine(box.Checked);
```

### E4 [3.9] (moderate)

Windows Forms code (top-level statements). What does it print?

```csharp title="E4"
var panel = new Panel();
var a = new RadioButton { Text = "A" };
var b = new RadioButton { Text = "B" };
panel.Controls.Add(a);
panel.Controls.Add(b);
a.CheckedChanged += (s, e) => Console.WriteLine($"A {a.Checked}");
b.CheckedChanged += (s, e) => Console.WriteLine($"B {b.Checked}");
a.Checked = true;
b.Checked = true;
```

### E5 [3.5] (easy)

Windows Forms code (top-level statements). What does it print?

```csharp title="E5"
var list = new ListBox();
list.Items.AddRange(new object[] { "red", "green", "blue" });
list.Items.Remove("green");
list.Items.Insert(0, "white");
Console.WriteLine(string.Join(",", list.Items.Cast<string>()));
Console.WriteLine(list.Items.IndexOf("blue"));
```

### E6 [3.5] (moderate)

Windows Forms code (top-level statements). What does it print?

```csharp title="E6"
var list = new ListBox { Sorted = true };
foreach (var item in new[] { "pear", "apple", "mango" }) list.Items.Add(item);
Console.WriteLine(list.Items[0]);
Console.WriteLine(list.FindString("m"));
```

### E7 [3.11] (moderate)

Windows Forms code (top-level statements). What does it print?

```csharp title="E7"
var bar = new HScrollBar { Maximum = 100 };
bar.ValueChanged += (s, e) => Console.WriteLine($"ValueChanged {bar.Value}");
bar.Scroll += (s, e) => Console.WriteLine("Scroll");
bar.Value = 40;
bar.Value = 40;
bar.Value = 75;
```

### E8 [3.4] (moderate)

Windows Forms code (top-level statements). What does it print?

```csharp title="E8"
var button = new Button();
int count = 0;
button.Click += (s, e) => count++;
var form = new Form { ShowInTaskbar = false, Opacity = 0 };
form.Controls.Add(button);
form.Show();
button.PerformClick();
button.Enabled = false;
button.PerformClick();
Console.WriteLine(count);
form.Close();
```

### E9 [3.1] (moderate)

Windows Forms code (top-level statements). What does it print?

```csharp title="E9"
var form = new Form { ShowInTaskbar = false, Opacity = 0 };
form.Load += (s, e) => Console.WriteLine("Load");
form.Shown += (s, e) => Console.WriteLine("Shown");
form.FormClosing += (s, e) => Console.WriteLine("FormClosing");
form.FormClosed += (s, e) => Console.WriteLine("FormClosed");
form.Shown += (s, e) => form.Close();
Application.Run(form);
```

### E10 [3.1] (challenging)

Windows Forms code (top-level statements). What does it print?

```csharp title="E10"
var form = new Form { ShowInTaskbar = false, Opacity = 0 };
int attempts = 0;
form.FormClosing += (s, e) =>
{
    attempts++;
    e.Cancel = attempts == 1;
    Console.WriteLine($"attempt {attempts}, cancelled {e.Cancel}");
};
form.Show();
form.Close();
Console.WriteLine(form.Visible);
form.Close();
Console.WriteLine(form.Visible);
```

### E11 [3.15] (moderate)

Windows Forms code (top-level statements). What does it print?

```csharp title="E11"
var tree = new TreeView();
var root = tree.Nodes.Add("College");
var dept = root.Nodes.Add("IT");
var course = dept.Nodes.Add("MScIT");
Console.WriteLine(course.FullPath);
Console.WriteLine(course.Level);
Console.WriteLine(tree.GetNodeCount(true));
```

### E12 [3.14] (moderate)

Windows Forms code (top-level statements). What does it print?

```csharp title="E12"
var item = new ListViewItem(new[] { "12", "Asha", "78" });
Console.WriteLine(item.Text);
Console.WriteLine(item.SubItems.Count);
Console.WriteLine(item.SubItems[2].Text);
```

### E13 [3.13] (moderate)

Windows Forms code (top-level statements). What does it print?

```csharp title="E13"
var panel = new Panel();
var box = new TextBox();
panel.Controls.Add(box);
panel.Enabled = false;
Console.WriteLine(box.Enabled);
panel.Enabled = true;
Console.WriteLine(box.Enabled);
```

### E14 [3.6] (moderate)

Windows Forms code (top-level statements). What does it print?

```csharp title="E14"
var combo = new ComboBox { DropDownStyle = ComboBoxStyle.DropDownList };
combo.Items.AddRange(new object[] { "BCA", "BScIT", "MScIT" });
combo.SelectedIndexChanged += (s, e) => Console.WriteLine($"{combo.SelectedIndex}:{combo.SelectedItem}");
combo.SelectedIndex = 2;
combo.SelectedItem = "BCA";
combo.SelectedIndex = -1;
```

### E15 [3.18] (challenging)

Windows Forms code (top-level statements). What does it print?

```csharp title="E15"
var counter = new Counter();
counter.ValueChanged += (s, e) => Console.WriteLine($"now {counter.Value}");
counter.Value = 1;
counter.Value = 1;
counter.Value = 2;

class Counter : UserControl
{
    private int value;
    public event EventHandler? ValueChanged;
    public int Value
    {
        get => value;
        set
        {
            if (this.value == value) return;
            this.value = value;
            ValueChanged?.Invoke(this, EventArgs.Empty);
        }
    }
}
```

## F. Debugging

Each program has one fault. Describe what happens, explain why and correct it.

### F1 [3.2] (easy)

Windows Forms code. Marks typed in a box must be added.

```csharp title="F1"
var box = new TextBox { Text = "45" };
int marks = box.Text;
Console.WriteLine(marks + 5);
```

### F2 [3.2] (moderate)

Windows Forms code. The program stops when the box is left empty.

```csharp title="F2"
var box = new TextBox { Text = "" };
int marks = int.Parse(box.Text);
Console.WriteLine(marks);
```

### F3 [3.5] (moderate)

Windows Forms code. The program reads the selected city.

```csharp title="F3"
var list = new ListBox();
list.Items.Add("Surat");
Console.WriteLine(list.SelectedItem.ToString());
```

### F4 [3.5] (challenging)

Windows Forms code. All items must be removed.

```csharp title="F4"
var list = new ListBox();
list.Items.AddRange(new object[] { "a", "b", "c", "d" });
for (int i = 0; i < list.Items.Count; i++)
{
    list.Items.RemoveAt(i);
}
Console.WriteLine(list.Items.Count);
```

### F5 [3.11] (moderate)

Windows Forms code. The bar must be set to 150.

```csharp title="F5"
var bar = new HScrollBar();
bar.Value = 150;
Console.WriteLine(bar.Value);
```

### F6 [3.12] (easy)

Windows Forms code. The interval of half a second is rejected.

```csharp title="F6"
var timer = new System.Windows.Forms.Timer();
timer.Interval = (int)0.5;
Console.WriteLine(timer.Interval);
```

### F7 [3.4] (moderate)

Windows Forms code. Clicking the button should print once.

```csharp title="F7"
var button = new Button();
EventHandler handler = (s, e) => Console.WriteLine("saved");
button.Click += handler;
button.Click += handler;
var form = new Form { ShowInTaskbar = false, Opacity = 0 };
form.Controls.Add(button);
form.Show();
button.PerformClick();
form.Close();
```

### F8 [3.14] (moderate)

Windows Forms code. A row with marks must be added.

```csharp title="F8"
var view = new ListView { View = View.Details };
view.Items.Add("Asha");
view.Items.Add("78");
Console.WriteLine(view.Items.Count);
```

### F9 [3.15] (moderate)

Windows Forms code. The course must be placed under its department.

```csharp title="F9"
var tree = new TreeView();
var department = tree.Nodes.Add("IT");
tree.Nodes.Add("MScIT");
Console.WriteLine(department.Nodes.Count);
```

### F10 [3.9] (moderate)

Windows Forms code. The user should be able to choose one size and one colour.

```csharp title="F10"
var form = new Panel();
var small = new RadioButton();
var red = new RadioButton();
form.Controls.Add(small);
form.Controls.Add(red);
small.Checked = true;
red.Checked = true;
Console.WriteLine($"{small.Checked} {red.Checked}");
```
