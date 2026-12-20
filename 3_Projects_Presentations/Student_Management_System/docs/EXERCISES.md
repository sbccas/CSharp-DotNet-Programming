# Limitations and exercises

## Known limitations

- No login or user roles: anyone who can open the program can change everything.
- No protection against two users changing the same record; the last save wins.
- Lists are loaded in full; there is no paging for large data.
- No backup, audit history or soft delete.
- One marks row per enrolment; there are no separate examination attempts.
- The interface is in English only and has not been checked with a screen reader.

## Exercises

1. Give the grid columns readable headings. (Unit 3 and 5)
2. Add a context menu to the students grid with Edit and Delete. (Unit 4)
3. Add an `IsActive` column and replace delete with deactivate. (Unit 5)
4. Add a `rowversion` column and warn when another user changed a student. (Unit 5)
5. Move the grade bands into a table and edit them on a new tab. (Units 2 and 5)
6. Print the report with `PrintDocument`. (Unit 4)
7. Write unit tests for `Rules`. (Unit 1 and 2)
8. Make loading asynchronous with `await` so the form stays responsive.

## Syllabus map

| Unit | Where it appears |
|---|---|
| 1. .NET framework and C# basics | Project file and namespaces; value types (`int`, `decimal`, `DateTime`), type conversion with `TryParse`, operators and `switch` in `Rules` |
| 2. Arrays, collections, classes and methods | `List<string>` of input problems, arrays of SQL statements in `EnrollmentRepository.Remove`, classes, records, methods and properties |
| 3. Windows forms and controls | `TextBox`, `Button`, `ComboBox`, `CheckBox`, `NumericUpDown`, `DateTimePicker`, `ErrorProvider`, `TabControl`, events, `Dock` and `Anchor` |
| 4. Dialogs, menus and layout | `MessageBox`, a custom modal dialog, `SaveFileDialog`, `MenuStrip`, `ToolStrip`, `StatusStrip`, layout panels |
| 5. ADO.NET | Connection, command, parameters, `DataReader` results, `DataAdapter`, `DataTable`, `DataGridView` binding, stored procedures, transactions |
