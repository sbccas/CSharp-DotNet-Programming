---
group: cheat-sheets
order: 12
title: SQL CRUD commands
summary: SELECT, INSERT, UPDATE and DELETE with the practice table.
units: [5]
---

# SQL CRUD commands

```sql
SELECT RollNo, FullName FROM dbo.Student WHERE Semester = 4 ORDER BY RollNo;

INSERT INTO dbo.Student (RollNo, FullName, Semester, DepartmentId)
VALUES (201, N'Sara Rana', 1, 1);

UPDATE dbo.Student SET Marks = 72 WHERE RollNo = 102;

DELETE FROM dbo.Student WHERE RollNo = 106;
```

- Never run `UPDATE` or `DELETE` without checking the `WHERE` clause.
- `NULL` is tested with `IS NULL`, not `= NULL`.
- Work only on a practice database with invented data.
