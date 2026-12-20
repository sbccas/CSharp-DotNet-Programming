---
group: cheat-sheets
order: 13
title: Parameterized queries
summary: Send values separately from SQL text.
units: [5]
---

# Parameterized queries

```csharp
using var command = new SqlCommand("SELECT FullName FROM dbo.Student WHERE City = @City", connection);
command.Parameters.Add("@City", SqlDbType.NVarChar, 40).Value = txtCity.Text;
```

- Never join typed text into SQL. That allows SQL injection and breaks on apostrophes.
- Give a type and size. Use `DBNull.Value` to send NULL.
- OLE DB uses `?` placeholders matched by the order of adding.
- Stored procedure: `CommandType = CommandType.StoredProcedure`; output parameters use
  `Direction = ParameterDirection.Output`.
