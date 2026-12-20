---
title: "Unit 4 Question Bank: Built-In Dialog Boxes, Containers and Menus"
unit: 4
status: approved
reviewedOn: 2026-12-20
reviewedBy: "Asst. Prof. Hitesh P. Patel"
containsAnswers: false
---

# Unit 4 Question Bank: Built-In Dialog Boxes, Containers and Menus

> Course 403: C#.NET · Unit 4 · Status: draft · Questions only, no answers

**About these questions.** These are original practice questions written for this course to support the
Unit 4 lecture notes. They are **not** previous-year university examination questions and do not predict
examination papers. Each question is tagged with its official topic code and a difficulty. Mark values are
suggestions for practice and should be confirmed by the subject faculty.

## A. Short-answer questions (2–3 marks)

1. [4.1] (easy) What is the use of the `Filter` property of OpenFileDialog?
2. [4.1] (easy) Which property gives all chosen paths when several files may be selected?
3. [4.1] (moderate) Why must the result of `ShowDialog` be tested?
4. [4.2] (easy) What does `OverwritePrompt` do?
5. [4.2] (easy) What is `DefaultExt` used for?
6. [4.2] (moderate) Does SaveFileDialog write the file itself?
7. [4.3] (easy) Which property of FontDialog holds the chosen font?
8. [4.3] (moderate) How is the FontDialog made to offer a text colour?
9. [4.4] (easy) Which property of ColorDialog holds the chosen colour?
10. [4.4] (easy) What does `FullOpen = true` do?
11. [4.5] (easy) Which object does a PrintDialog need to know what to print?
12. [4.5] (moderate) What is the purpose of `HasMorePages`?
13. [4.6] (easy) What is a MenuStrip?
14. [4.6] (easy) How is a keyboard shortcut given to a menu item?
15. [4.6] (moderate) What is the difference between a MenuStrip and a ContextMenuStrip?
16. [4.7] (easy) Name any three items that can be placed on a ToolStrip.
17. [4.7] (moderate) Why do a menu item and a tool button often call the same method?
18. [4.8] (easy) What is shown in a StatusStrip?
19. [4.8] (easy) Which StatusStrip item shows progress?
20. [4.9] (easy) Which property sets the direction of a FlowLayoutPanel?
21. [4.9] (moderate) What does `WrapContents` control?
22. [4.10] (easy) Differentiate between a GroupBox and a Panel.
23. [4.10] (easy) What happens to child controls when the container is disabled?
24. [4.11] (easy) How many panels does a SplitContainer have?
25. [4.11] (moderate) What is `SplitterDistance`?
26. [4.12] (easy) Which class represents one page of a TabControl?
27. [4.12] (easy) Which event is raised when another tab is chosen?
28. [4.13] (easy) Name the three size types of a column of a TableLayoutPanel.
29. [4.13] (moderate) What does `SetColumnSpan` do?
30. [4.1] (moderate) What does `using` with a dialog object ensure?

## B. Descriptive questions (5–7 marks)

1. [4.1] (moderate) Explain OpenFileDialog with its properties and a program that reads a text file safely.
2. [4.2] (moderate) Explain SaveFileDialog and compare it with OpenFileDialog.
3. [4.3] (moderate) Explain FontDialog with its properties and applying the chosen font.
4. [4.4] (moderate) Explain ColorDialog with a program that changes the colours of a form.
5. [4.5] (challenging) Explain printing in Windows Forms using PrintDialog and PrintDocument.
6. [4.5] (moderate) Differentiate between PrintDialog, PageSetupDialog and PrintPreviewDialog.
7. [4.6] (moderate) Explain the creation of menus with MenuStrip: items, submenus, separators, shortcuts and check marks.
8. [4.6] (moderate) Explain context menus and the events used to enable or disable their items.
9. [4.6] (challenging) Explain how menu items are created at run time, with an example.
10. [4.7] (moderate) Explain the ToolStrip control and its items.
11. [4.8] (moderate) Explain the StatusStrip control with status labels and a progress bar.
12. [4.9] (moderate) Explain the FlowLayoutPanel with its layout properties.
13. [4.10] (moderate) Explain GroupBox and Panel as containers with suitable examples.
14. [4.11] (moderate) Explain the SplitContainer control and its use in an explorer-like window.
15. [4.12] (moderate) Explain the TabControl with adding and removing pages at run time.
16. [4.13] (moderate) Explain the TableLayoutPanel with rows, columns, size styles and spanning.
17. [4.13] (challenging) Compare FlowLayoutPanel, TableLayoutPanel and docking with anchoring for resizable forms.
18. [4.1] (challenging) Explain the general steps for using any built-in dialog box.
19. [4.2] (challenging) Explain how unsaved changes are protected in an editor.
20. [4.6] (moderate) Explain access keys and shortcut keys in menus.
21. [4.12] (moderate) Differentiate between a TabControl and several forms for organising a large task.
22. [4.10] (moderate) Explain the Controls collection of a container and looping through it.
23. [4.3] (moderate) Why should a file or font choice be applied only after OK?
24. [4.8] (challenging) Explain how long work can update a status bar without freezing the form.
25. [4.11] (challenging) Explain docking order when a form has a menu, tool strip, status strip and a filling control.

## C. Programming and application-design questions

1. [4.1] (easy) Open a picture chosen by the user and show it.
2. [4.1] (moderate) Open a text file and count its lines and words.
3. [4.2] (moderate) Save the text of a box with overwrite confirmation and error handling.
4. [4.2] (moderate) Export the items of a ListBox to a CSV file.
5. [4.3] (easy) Change the font of a box with FontDialog.
6. [4.4] (easy) Let the user choose the back colour and fore colour of a label.
7. [4.5] (challenging) Print a list of 100 lines over several pages.
8. [4.6] (moderate) Build File, Edit and Help menus with shortcuts and an About box.
9. [4.6] (moderate) Add a context menu to a ListBox with Delete and Rename.
10. [4.7] (moderate) Create a toolbar with New, Open and Save that share code with the menu.
11. [4.8] (moderate) Show the number of characters and the current time in a status strip.
12. [4.9] (moderate) Generate buttons for a list of subjects at run time in a flow panel.
13. [4.10] (moderate) Make an order form using three group boxes.
14. [4.11] (challenging) Make a two-pane viewer: list of names on the left, details on the right.
15. [4.12] (moderate) Divide a registration form into three tabs and validate before the last tab.
16. [4.13] (challenging) Lay out a calculator keypad that resizes with the window.
17. [4.1] (challenging) Write an image viewer with Next and Previous for a chosen folder.
18. [4.6] (challenging) Keep a Recent files menu of five entries.
19. [4.12] (challenging) Make a tabbed editor where each tab holds one file.
20. [4.4] (moderate) Save the chosen colour to a settings file and restore it.

## D. Multiple-choice questions

See `mcq.yaml`: 91 questions covering every official Unit 4 topic.

## E. Event-flow and behaviour prediction

Write what each program prints and explain the order of the events.

### E1 [4.6] (easy)

Windows Forms code (top-level statements). What does it print?

```csharp title="E1"
var item = new ToolStripMenuItem("Save");
item.Click += (s, e) => Console.WriteLine("saving");
item.PerformClick();
item.Enabled = false;
item.PerformClick();
Console.WriteLine("done");
```

### E2 [4.6] (moderate)

Windows Forms code (top-level statements). What does it print?

```csharp title="E2"
var item = new ToolStripMenuItem("Bold") { CheckOnClick = true };
item.CheckedChanged += (s, e) => Console.WriteLine($"checked {item.Checked}");
item.Click += (s, e) => Console.WriteLine("click");
item.PerformClick();
item.PerformClick();
```

### E3 [4.7] (moderate)

Windows Forms code (top-level statements). What does it print?

```csharp title="E3"
var strip = new ToolStrip();
EventHandler show = (s, e) => Console.WriteLine(((ToolStripButton)s!).Text);
foreach (var text in new[] { "Cut", "Copy" }) strip.Items.Add(new ToolStripButton(text, null, show));
((ToolStripButton)strip.Items[1]).PerformClick();
((ToolStripButton)strip.Items[0]).PerformClick();
Console.WriteLine(strip.Items.Count);
```

### E4 [4.8] (easy)

Windows Forms code (top-level statements). What does it print?

```csharp title="E4"
var status = new StatusStrip();
var label = new ToolStripStatusLabel("Ready");
status.Items.Add(label);
Console.WriteLine(label.Text);
label.TextChanged += (s, e) => Console.WriteLine($"now {label.Text}");
label.Text = "Saved";
label.Text = "Saved";
```

### E5 [4.8] (moderate)

Windows Forms code (top-level statements). What does it print?

```csharp title="E5"
var bar = new ToolStripProgressBar { Maximum = 3 };
for (int i = 1; i <= 4; i++)
{
    try
    {
        bar.Value = i;
        Console.WriteLine($"step {bar.Value}");
    }
    catch (ArgumentOutOfRangeException)
    {
        Console.WriteLine($"rejected {i}");
    }
}
```

### E6 [4.9] (moderate)

Windows Forms code (top-level statements). What does it print?

```csharp title="E6"
var flow = new FlowLayoutPanel();
foreach (var text in new[] { "A", "B", "C" }) flow.Controls.Add(new Button { Text = text });
flow.Controls.SetChildIndex(flow.Controls[2], 0);
Console.WriteLine(string.Join(" ", flow.Controls.Cast<Control>().Select(c => c.Text)));
```

### E7 [4.10] (easy)

Windows Forms code (top-level statements). What does it print?

```csharp title="E7"
var box = new GroupBox();
box.ControlAdded += (s, e) => Console.WriteLine($"added {e.Control!.Name}");
box.ControlRemoved += (s, e) => Console.WriteLine($"removed {e.Control!.Name}");
var first = new TextBox { Name = "txtOne" };
box.Controls.Add(first);
box.Controls.Add(new TextBox { Name = "txtTwo" });
box.Controls.Remove(first);
Console.WriteLine(box.Controls.Count);
```

### E8 [4.11] (challenging)

Windows Forms code (top-level statements). What does it print?

```csharp title="E8"
var split = new SplitContainer { Width = 400 };
split.Panel1MinSize = 100;
split.SplitterDistance = 50;
Console.WriteLine(split.SplitterDistance);
split.SplitterDistance = 200;
Console.WriteLine(split.SplitterDistance);
```

### E9 [4.12] (moderate)

Windows Forms code (top-level statements). What does it print?

```csharp title="E9"
var tabs = new TabControl();
tabs.TabPages.Add("one", "One");
tabs.TabPages.Add("two", "Two");
var form = new Form { ShowInTaskbar = false, Opacity = 0 };
form.Controls.Add(tabs);
form.Show();
tabs.SelectedIndexChanged += (s, e) => Console.WriteLine($"page {tabs.SelectedTab!.Text}");
tabs.SelectedIndex = 1;
tabs.SelectedIndex = 1;
tabs.SelectedIndex = 0;
form.Close();
```

### E10 [4.12] (moderate)

Windows Forms code (top-level statements). What does it print?

```csharp title="E10"
var tabs = new TabControl();
foreach (var name in new[] { "A", "B", "C" }) tabs.TabPages.Add(name, name);
tabs.TabPages.RemoveByKey("B");
Console.WriteLine(tabs.TabPages.Count);
Console.WriteLine(tabs.TabPages[1].Text);
Console.WriteLine(tabs.TabPages.ContainsKey("B"));
```

### E11 [4.13] (moderate)

Windows Forms code (top-level statements). What does it print?

```csharp title="E11"
var table = new TableLayoutPanel { ColumnCount = 2, RowCount = 2 };
var title = new Label { Name = "title" };
table.Controls.Add(title, 0, 0);
table.SetColumnSpan(title, 2);
var button = new Button();
table.Controls.Add(button, 1, 1);
Console.WriteLine($"{table.GetColumn(title)} {table.GetColumnSpan(title)}");
Console.WriteLine($"{table.GetColumn(button)},{table.GetRow(button)}");
```

### E12 [4.1] (moderate)

Windows Forms code (top-level statements). What does it print?

```csharp title="E12"
var dialog = new OpenFileDialog { Filter = "Text|*.txt|All|*.*" };
Console.WriteLine(dialog.FilterIndex);
Console.WriteLine(dialog.Filter.Split('|').Length / 2);
Console.WriteLine(dialog.FileName.Length);
```

### E13 [4.2] (easy)

Windows Forms code (top-level statements). What does it print?

```csharp title="E13"
var dialog = new SaveFileDialog();
Console.WriteLine(dialog.OverwritePrompt);
Console.WriteLine(dialog.CreatePrompt);
Console.WriteLine(dialog.AddExtension);
```

### E14 [4.4] (easy)

Windows Forms code (top-level statements). What does it print?

```csharp title="E14"
var dialog = new ColorDialog();
Console.WriteLine(dialog.Color.Name);
Console.WriteLine(dialog.FullOpen);
dialog.Color = Color.Red;
Console.WriteLine(dialog.Color.Name);
```

### E15 [4.6] (challenging)

Windows Forms code (top-level statements). What does it print?

```csharp title="E15"
var list = new ListBox();
var delete = new ToolStripMenuItem("Delete");
var menu = new ContextMenuStrip();
menu.Items.Add(delete);
menu.Opening += (s, e) =>
{
    delete.Enabled = list.SelectedIndex >= 0;
    Console.WriteLine($"opening, delete enabled: {delete.Enabled}");
};
var form = new Form { ShowInTaskbar = false, Opacity = 0 };
form.Controls.Add(list);
list.Items.Add("notes");
form.Show();
menu.Show(list, new Point(1, 1));
menu.Close();
list.SelectedIndex = 0;
menu.Show(list, new Point(1, 1));
menu.Close();
form.Close();
```

## F. Debugging

Each program has one fault. Describe what happens, explain why and correct it.

### F1 [4.1] (moderate)

Windows Forms code. The dialog's filter must list text files.

```csharp title="F1"
var dialog = new OpenFileDialog();
dialog.Filter = "Text files (*.txt)";
Console.WriteLine(dialog.Filter);
```

### F2 [4.2] (easy)

C# code. The note must be saved in a folder that does not exist yet.

```csharp title="F2"
var path = Path.Combine(Path.GetTempPath(), Guid.NewGuid().ToString("N"), "note.txt");
File.WriteAllText(path, "hello");
Console.WriteLine("saved");
```

### F3 [4.6] (moderate)

Windows Forms code. Save must run once for each click.

```csharp title="F3"
var item = new ToolStripMenuItem("Save");
void Save(object? s, EventArgs e) => Console.WriteLine("saved");
item.Click += Save;
item.Click += Save;
item.PerformClick();
```

### F4 [4.6] (moderate)

Windows Forms code. The Open command must be inside the File menu.

```csharp title="F4"
var menu = new MenuStrip();
var file = new ToolStripMenuItem("File");
menu.Items.Add(file);
menu.Items.Add(new ToolStripMenuItem("Open"));
Console.WriteLine(file.DropDownItems.Count);
```

### F5 [4.7] (easy)

Windows Forms code. The second button cannot be read.

```csharp title="F5"
var strip = new ToolStrip();
strip.Items.Add("New");
strip.Items.Add("Open");
Console.WriteLine(strip.Items[2].Text);
```

### F6 [4.8] (moderate)

Windows Forms code. A job of five files must fill the bar.

```csharp title="F6"
var bar = new ToolStripProgressBar { Maximum = 4 };
for (int i = 1; i <= 5; i++) bar.Value = i;
Console.WriteLine(bar.Value);
```

### F7 [4.9] (moderate)

Windows Forms code. All buttons must be removed from the panel.

```csharp title="F7"
var list = new List<Control> { new Button(), new Button() };
var flow = new FlowLayoutPanel();
flow.Controls.AddRange(list.ToArray());
foreach (var control in list)
{
    flow.Controls.Remove(control);
    list.Remove(control);
}
Console.WriteLine(flow.Controls.Count);
```

### F8 [4.10] (moderate)

Windows Forms code. The names of the ticked toppings are needed.

```csharp title="F8"
var group = new GroupBox();
group.Controls.Add(new Label { Text = "Toppings" });
group.Controls.Add(new CheckBox { Text = "Corn", Checked = true });
foreach (CheckBox box in group.Controls)
{
    if (box.Checked) Console.WriteLine(box.Text);
}
```

### F9 [4.12] (moderate)

Windows Forms code. The title of the second page must be read.

```csharp title="F9"
var tabs = new TabControl();
tabs.TabPages.Add("One");
tabs.TabPages.Add("Two");
Console.WriteLine(tabs.TabPages["Two"]!.Text);
```

### F10 [4.13] (moderate)

Windows Forms code. The button must be in the second column.

```csharp title="F10"
var table = new TableLayoutPanel { ColumnCount = 2, RowCount = 2 };
var button = new Button();
table.Controls.Add(button, 0, 1);
Console.WriteLine($"column {table.GetColumn(button)}, row {table.GetRow(button)}");
```
