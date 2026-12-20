---
group: cheat-sheets
order: 11
title: ADO.NET classes and methods
summary: Connection, command, reader, adapter and DataSet members.
units: [5]
---

# ADO.NET classes and methods

| Class | Members |
|---|---|
| `SqlConnection` | `Open`, `Close`, `State`, `BeginTransaction` |
| `SqlCommand` | `CommandText`, `CommandType`, `Parameters`, `ExecuteReader`, `ExecuteScalar`, `ExecuteNonQuery` |
| `SqlDataReader` | `Read`, `HasRows`, `IsDBNull`, `GetInt32`, `GetString`, `Close` |
| `SqlDataAdapter` | `SelectCommand`, `Fill`, `Update` |
| `DataSet` / `DataTable` | `Tables`, `Rows`, `Columns`, `Relations`, `AcceptChanges`, `RejectChanges` |
| `BindingSource` | `DataSource`, `Position`, `Current`, `Filter`, `MoveNext` |

```csharp
using var connection = new SqlConnection(connectionString);
using var command = new SqlCommand("SELECT COUNT(*) FROM dbo.Student", connection);
connection.Open();
int count = (int)command.ExecuteScalar();
```

Modern provider package: `Microsoft.Data.SqlClient`. OLE DB: `System.Data.OleDb` (Windows only).
