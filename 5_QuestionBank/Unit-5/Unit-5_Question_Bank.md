---
title: "Unit 5 Question Bank: Database Programming with ADO.NET"
unit: 5
status: approved
reviewedOn: 2026-12-20
reviewedBy: "Asst. Prof. Hitesh P. Patel"
containsAnswers: false
---

# Unit 5 Question Bank: Database Programming with ADO.NET

> Course 403: C#.NET · Unit 5 · Status: draft · Questions only, no answers

**About these questions.** These are original practice questions written for this course to support the
Unit 5 lecture notes. They are **not** previous-year university examination questions and do not predict
examination papers. Each question is tagged with its official topic code and a difficulty. Mark values are
suggestions for practice and should be confirmed by the subject faculty.

**Database programs.** A program marked *Database program* needs SQL Server LocalDB and a practice database whose
name starts with `CS403_`, created with `Unit-5/_database/school-setup.sql`. In these programs `connectionString`
points to that database. Run the script again before each program so that the data is the same each time.

## A. Short-answer questions (2–3 marks)

1. [5.1] (easy) What is ADO.NET?
2. [5.2] (moderate) State two differences between connected and disconnected access.
3. [5.1] (easy) Name two situations suited to a DataReader.
4. [5.2] (easy) Name the four main objects of a data provider.
5. [5.2] (moderate) What is the difference between a DataReader and a DataSet?
6. [5.3] (easy) What is a connection string?
7. [5.3] (moderate) Why is Windows authentication preferred for practice programs?
8. [5.3] (moderate) What is connection pooling?
9. [5.4] (easy) When is ExecuteScalar used?
10. [5.4] (easy) What does ExecuteNonQuery return for an UPDATE?
11. [5.4] (moderate) What is a SqlParameter?
12. [5.5] (easy) What does the Read method of a DataReader return?
13. [5.5] (moderate) Why should a DataReader be closed early?
14. [5.6] (easy) What does the Fill method do?
15. [5.6] (moderate) What is the use of SqlCommandBuilder?
16. [5.7] (easy) Name three classes of the SQL Server provider.
17. [5.7] (moderate) What does Encrypt in a SQL Server connection string control?
18. [5.8] (easy) Which data sources can be reached through OLE DB?
19. [5.8] (moderate) How are parameters written for OleDbCommand?
20. [5.9] (easy) What is a DataTable?
21. [5.9] (moderate) What is the RowState of a row?
22. [5.9] (moderate) What does AcceptChanges do?
23. [5.10] (easy) Which property of a DataGridView sets the data to be shown?
24. [5.10] (moderate) Why is DataGridView used instead of DataGrid in current .NET?
25. [5.11] (easy) What is design-time data binding?
26. [5.11] (moderate) What is the role of a BindingSource?
27. [5.12] (easy) Write the statement that binds a grid to a DataTable.
28. [5.12] (moderate) What is a simple binding?
29. [5.13] (easy) What is a stored procedure?
30. [5.13] (moderate) Differentiate between an output parameter and a return value.

## B. Descriptive questions (5–7 marks)

1. [5.1] (moderate) Explain the ADO.NET architecture with a labelled diagram of connected and disconnected access.
2. [5.1] (challenging) Compare connected and disconnected models and justify a choice for a library issue system.
3. [5.2] (moderate) Explain the components of a .NET data provider with their responsibilities.
4. [5.2] (moderate) Explain the life cycle of connection, command and reader objects, including disposal.
5. [5.3] (moderate) Explain the Connection object: properties, methods, states and error handling.
6. [5.3] (challenging) Explain how connection strings should be stored and protected in an application.
7. [5.4] (moderate) Explain the Command object and its three execute methods with examples.
8. [5.4] (challenging) Explain SQL injection with a harmless example and how parameterized commands prevent it.
9. [5.4] (challenging) Explain transactions with commit and rollback using a fee transfer.
10. [5.5] (moderate) Explain the DataReader with its properties and methods and a program that lists records.
11. [5.6] (moderate) Explain the DataAdapter and its four command properties.
12. [5.6] (challenging) Explain how changes made offline are saved and how a concurrency conflict is detected.
13. [5.7] (moderate) Explain the SQL Server .NET data provider and its main classes.
14. [5.7] (moderate) Explain error handling for database operations using SqlException.
15. [5.8] (moderate) Explain the OLE DB .NET data provider with a sample that reads an Access table.
16. [5.8] (moderate) Compare the SQL Server and OLE DB providers.
17. [5.9] (moderate) Explain the DataSet object model.
18. [5.9] (challenging) Explain row states and row versions with examples.
19. [5.10] (moderate) Explain the data grid control and its important properties.
20. [5.10] (challenging) Explain validation of values entered in a DataGridView.
21. [5.11] (moderate) Explain the steps of design-time data binding.
22. [5.12] (moderate) Explain run-time data binding with simple and complex binding examples.
23. [5.12] (challenging) Explain master and detail display using two BindingSources.
24. [5.13] (moderate) Explain how a stored procedure with input parameters is created and called.
25. [5.13] (challenging) Explain output parameters, return values and transactions in stored procedures.

## C. Programming and application-design questions

1. [5.1] (moderate) Design the classes and objects needed for a book catalogue that can be read online and edited offline, and justify each.
2. [5.2] (moderate) Write a program that shows the departments using Connection, Command and DataReader, disposing every object.
3. [5.3] (moderate) Write a form with a Test Connection button that reports success or a clear failure message.
4. [5.3] (challenging) Write a class that reads the connection string from a setting and never contains a password.
5. [5.4] (moderate) Write a form that adds a student with parameters and reports a duplicate roll number.
6. [5.4] (moderate) Write a program that shows the number of students and the highest marks using ExecuteScalar.
7. [5.4] (challenging) Write a fee transfer between two accounts inside a transaction with rollback.
8. [5.5] (moderate) List students of a chosen semester in a ListBox using a DataReader, handling NULL marks.
9. [5.5] (challenging) Export the rows of a query to a text file while reading them one at a time.
10. [5.6] (moderate) Fill a grid with a DataAdapter and save edits with a SqlCommandBuilder.
11. [5.6] (challenging) Write an adapter with your own UpdateCommand and parameters that use source columns.
12. [5.7] (moderate) Write a program that catches SqlException and shows a different message for errors 2627 and 547.
13. [5.8] (moderate) Read a table from an Access database with the OLE DB provider and positional parameters.
14. [5.9] (moderate) Build a DataSet with two related tables in code and list each department with its students.
15. [5.9] (challenging) Count the added, modified and deleted rows of a DataTable and undo them.
16. [5.10] (moderate) Configure a DataGridView that is read only, selects full rows and formats marks.
17. [5.11] (moderate) Describe and carry out the steps to build a student browsing form with design-time binding.
18. [5.12] (moderate) Bind text boxes to a BindingSource and add Previous and Next buttons with a position label.
19. [5.13] (moderate) Create a stored procedure that returns students of a city and call it from a form.
20. [5.13] (challenging) Create a procedure with an output parameter and a return value and use both in a program.

## D. Multiple-choice questions

The 104 multiple-choice questions are in `mcq.yaml`, with no answers.

## E. Output and database-state prediction

Write what each program prints and explain why.

### E1 [5.1] (moderate)

Database program (top-level statements). What does it print?

```csharp title="E1"
using var connection = new SqlConnection(connectionString);
using var adapter = new SqlDataAdapter("SELECT RollNo FROM dbo.Student WHERE Semester = 2 ORDER BY RollNo", connection);
var table = new DataTable();
Console.WriteLine(connection.State);
adapter.Fill(table);
Console.WriteLine(connection.State);
foreach (DataRow row in table.Rows) Console.WriteLine(row["RollNo"]);
```

### E2 [5.2] (easy)

Database program (top-level statements). What does it print?

```csharp title="E2"
using var connection = new SqlConnection(connectionString);
connection.StateChange += (s, e) => Console.WriteLine($"{e.OriginalState} to {e.CurrentState}");
connection.Open();
Console.WriteLine("working");
connection.Close();
```

### E3 [5.3] (easy)

Database program (top-level statements). What does it print?

```csharp title="E3"
var connection = new SqlConnection(connectionString);
using (connection)
{
    connection.Open();
    Console.WriteLine(connection.State);
}
Console.WriteLine(connection.State);
```

### E4 [5.4] (moderate)

Database program (top-level statements). What does it print?

```csharp title="E4"
using var connection = new SqlConnection(connectionString);
connection.Open();
using var update = new SqlCommand("UPDATE dbo.Student SET City = N'Surat' WHERE City = N'Navsari'", connection);
Console.WriteLine(update.ExecuteNonQuery());
using var count = new SqlCommand("SELECT COUNT(*) FROM dbo.Student WHERE City = N'Surat'", connection);
Console.WriteLine(count.ExecuteScalar());
```

### E5 [5.4] (challenging)

Database program (top-level statements). What does it print?

```csharp title="E5"
using var connection = new SqlConnection(connectionString);
connection.Open();
using (SqlTransaction transaction = connection.BeginTransaction())
{
    using var add = new SqlCommand("UPDATE dbo.Account SET Balance = Balance + 100 WHERE AccountId = 2", connection, transaction);
    Console.WriteLine(add.ExecuteNonQuery());
    transaction.Rollback();
}
using var read = new SqlCommand("SELECT Balance FROM dbo.Account WHERE AccountId = 2", connection);
Console.WriteLine(FormattableString.Invariant($"{read.ExecuteScalar()}"));
```

### E6 [5.5] (moderate)

Database program (top-level statements). What does it print?

```csharp title="E6"
using var connection = new SqlConnection(connectionString);
using var command = new SqlCommand("SELECT FullName, Marks FROM dbo.Student WHERE Semester = 4 ORDER BY RollNo", connection);
connection.Open();
using SqlDataReader reader = command.ExecuteReader();
while (reader.Read())
{
    string marks = reader.IsDBNull(1) ? "absent" : FormattableString.Invariant($"{reader.GetDecimal(1)}");
    Console.WriteLine($"{reader.GetString(0)}: {marks}");
}
```

### E7 [5.6] (challenging)

Database program (top-level statements). What does it print?

```csharp title="E7"
using var connection = new SqlConnection(connectionString);
using var adapter = new SqlDataAdapter("SELECT StudentId, City FROM dbo.Student ORDER BY RollNo", connection);
using var builder = new SqlCommandBuilder(adapter);
var table = new DataTable();
adapter.Fill(table);
table.Rows[0]["City"] = "Vapi";
table.Rows[1]["City"] = "Vapi";
Console.WriteLine(adapter.Update(table));
Console.WriteLine(adapter.Update(table));
```

### E8 [5.7] (moderate)

Database program (top-level statements). What does it print?

```csharp title="E8"
using var connection = new SqlConnection(connectionString);
connection.Open();
using var command = new SqlCommand("INSERT INTO dbo.Department (DepartmentId, DepartmentName) VALUES (1, N'Arts')", connection);
try { command.ExecuteNonQuery(); Console.WriteLine("added"); }
catch (SqlException ex) { Console.WriteLine(ex.Number); }
finally { Console.WriteLine(connection.State); }
```

### E9 [5.9] (moderate)

C# code (top-level statements). What does it print?

```csharp title="E9"
var table = new DataTable();
table.Columns.Add("Item");
table.Rows.Add("Pen");
table.Rows.Add("Book");
table.AcceptChanges();
table.Rows[0].Delete();
table.Rows.Add("Bag");
foreach (DataRow row in table.Rows) Console.WriteLine(row.RowState);
```

### E10 [5.9] (moderate)

C# code (top-level statements). What does it print?

```csharp title="E10"
var table = new DataTable();
table.Columns.Add("Marks", typeof(int));
table.Rows.Add(40);
table.AcceptChanges();
table.Rows[0]["Marks"] = 55;
Console.WriteLine(table.Rows[0].RowState);
table.RejectChanges();
Console.WriteLine($"{table.Rows[0]["Marks"]} {table.Rows[0].RowState}");
```

### E11 [5.9] (challenging)

C# code (top-level statements). What does it print?

```csharp title="E11"
var set = new DataSet();
DataTable departments = set.Tables.Add("Department");
departments.Columns.Add("Id", typeof(int));
DataTable students = set.Tables.Add("Student");
students.Columns.Add("Name");
students.Columns.Add("DepartmentId", typeof(int));
departments.Rows.Add(1);
departments.Rows.Add(2);
students.Rows.Add("Asha", 1);
students.Rows.Add("Ravi", 1);
DataRelation link = set.Relations.Add("InDepartment", departments.Columns["Id"]!, students.Columns["DepartmentId"]!);
foreach (DataRow d in departments.Rows) Console.WriteLine($"{d["Id"]}: {d.GetChildRows(link).Length}");
```

### E12 [5.10] (moderate)

C# code (top-level statements). What does it print?

```csharp title="E12"
var table = new DataTable();
table.Columns.Add("Name");
table.Columns.Add("Marks", typeof(int));
table.Rows.Add("Asha", 78);
table.Rows.Add("Neha", 91);
table.Rows.Add("Ravi", 64);
var view = new DataView(table) { Sort = "Marks DESC" };
foreach (DataRowView row in view) Console.WriteLine(row["Name"]);
```

### E13 [5.12] (moderate)

Windows Forms code (top-level statements). What does it print?

```csharp title="E13"
var table = new DataTable();
table.Columns.Add("Name");
table.Rows.Add("Asha");
table.Rows.Add("Ravi");
var source = new BindingSource { DataSource = table };
source.PositionChanged += (s, e) => Console.WriteLine($"position {source.Position}");
source.MoveNext();
source.MoveNext();
source.MoveFirst();
```

### E14 [5.12] (challenging)

C# code (top-level statements). What does it print?

```csharp title="E14"
var table = new DataTable();
table.Columns.Add("Name");
table.ColumnChanged += (s, e) => Console.WriteLine($"changed to {e.ProposedValue}");
table.RowChanged += (s, e) => Console.WriteLine($"row {e.Action}");
table.Rows.Add("Asha");
table.Rows[0]["Name"] = "Asha P";
```

### E15 [5.13] (challenging)

Database program (top-level statements). What does it print?

```csharp title="E15"
using var connection = new SqlConnection(connectionString);
using var command = new SqlCommand("dbo.usp_DepartmentCount", connection) { CommandType = CommandType.StoredProcedure };
command.Parameters.AddWithValue("@DepartmentId", 9);
SqlParameter total = command.Parameters.Add("@Total", SqlDbType.Int);
total.Direction = ParameterDirection.Output;
SqlParameter status = command.Parameters.Add("@Return", SqlDbType.Int);
status.Direction = ParameterDirection.ReturnValue;
connection.Open();
command.ExecuteNonQuery();
Console.WriteLine($"total={total.Value} status={status.Value}");
```

## F. Debugging

Each program has one fault. Describe what happens, explain why and correct it.

### F1 [5.3] (moderate)

Database program. The program must show how many students there are.

```csharp title="F1"
using var connection = new SqlConnection(connectionString);
using var command = new SqlCommand("SELECT COUNT(*) FROM dbo.Student", connection);
Console.WriteLine(command.ExecuteScalar());
```

### F2 [5.4] (moderate)

Database program. The program must find the student whose name contains an apostrophe without an error.

```csharp title="F2"
using var connection = new SqlConnection(connectionString);
connection.Open();
string name = "D'Costa";
using var command = new SqlCommand("SELECT COUNT(*) FROM dbo.Student WHERE FullName = '" + name + "'", connection);
Console.WriteLine(command.ExecuteScalar());
```

### F3 [5.4] (easy)

Database program. The program must count the students of semester 4.

```csharp title="F3"
using var connection = new SqlConnection(connectionString);
connection.Open();
using var command = new SqlCommand("SELECT COUNT(*) FROM dbo.Student WHERE Semester = @semester", connection);
Console.WriteLine(command.ExecuteScalar());
```

### F4 [5.5] (moderate)

Database program. The program must print the first department name.

```csharp title="F4"
using var connection = new SqlConnection(connectionString);
using var command = new SqlCommand("SELECT DepartmentName FROM dbo.Department ORDER BY DepartmentId", connection);
connection.Open();
using SqlDataReader reader = command.ExecuteReader();
Console.WriteLine(reader.GetString(0));
```

### F5 [5.5] (challenging)

Database program. The program must print the number of departments and then the number of students.

```csharp title="F5"
using var connection = new SqlConnection(connectionString);
connection.Open();
using var first = new SqlCommand("SELECT COUNT(*) FROM dbo.Department", connection);
using SqlDataReader reader = first.ExecuteReader();
reader.Read();
Console.WriteLine(reader.GetInt32(0));
using var second = new SqlCommand("SELECT COUNT(*) FROM dbo.Student", connection);
Console.WriteLine(second.ExecuteScalar());
```

### F6 [5.4] (challenging)

Database program. The program must take 50 from the library account only if both updates succeed.

```csharp title="F6"
using var connection = new SqlConnection(connectionString);
connection.Open();
using SqlTransaction transaction = connection.BeginTransaction();
using var command = new SqlCommand("UPDATE dbo.Account SET Balance = Balance - 50 WHERE AccountId = 1", connection);
command.ExecuteNonQuery();
transaction.Commit();
Console.WriteLine("saved");
```

### F7 [5.13] (moderate)

Database program. The program must use the procedure to show the number of students in department 1.

```csharp title="F7"
using var connection = new SqlConnection(connectionString);
using var command = new SqlCommand("dbo.usp_DepartmentCount", connection);
command.Parameters.AddWithValue("@DepartmentId", 1);
connection.Open();
command.ExecuteNonQuery();
Console.WriteLine("done");
```

### F8 [5.9] (moderate)

C# code. The program must print how many rows were added since the table was loaded.

```csharp title="F8"
var table = new DataTable();
table.Columns.Add("Name");
table.Rows.Add("Asha");
table.AcceptChanges();
table.Rows.Add("Ravi");
table.AcceptChanges();
Console.WriteLine(table.GetChanges(DataRowState.Added)!.Rows.Count);
```

### F9 [5.9] (easy)

C# code. The program must remove the second name and print the number of names left.

```csharp title="F9"
var table = new DataTable();
table.Columns.Add("Name");
table.Rows.Add("Asha");
table.Rows.Add("Ravi");
table.AcceptChanges();
table.Rows[1].Delete();
Console.WriteLine(table.Rows.Count);
```

### F10 [5.12] (moderate)

Windows Forms code. The label must show the name of the second student.

```csharp title="F10"
var table = new DataTable();
table.Columns.Add("Name");
table.Rows.Add("Asha");
table.Rows.Add("Ravi");
var source = new BindingSource { DataSource = table };
Console.WriteLine(((DataRowView)source.Current!)["Name"]);
```
