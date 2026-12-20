---
group: cheat-sheets
order: 14
title: Connected and disconnected architecture
summary: DataReader compared with DataSet and DataAdapter.
units: [5]
---

# Connected and disconnected architecture

| | Connected | Disconnected |
|---|---|---|
| Objects | Connection, Command, DataReader | DataAdapter, DataSet, DataTable |
| Connection | open while reading | open only during `Fill` and `Update` |
| Movement | forward only | any row, any time |
| Editing | no | yes, saved by `Update` |
| Memory | small | holds all rows |
| Freshness | current | can be out of date |

```csharp
adapter.Fill(table);        // opens, copies, closes
table.Rows[0]["City"] = "Vapi";
adapter.Update(table);      // needs insert/update/delete commands
```
