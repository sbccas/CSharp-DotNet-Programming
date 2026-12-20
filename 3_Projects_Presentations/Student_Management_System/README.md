# Student Management System (capstone, draft)

A desktop learning project that brings the five units of Course 403 C#.NET together: a Windows Forms
program that keeps fictional students, courses, enrolments and marks in SQL Server.

**It is a learning project. It is not production-ready and must not hold real student records.**
The grade bands and marks scheme are examples, not university rules. The course codes are invented.

## What it does

- Add, change, search, filter and delete students, with input checks and a confirmation before deleting.
- Keep courses; a course that has enrolments cannot be deleted.
- Enrol students, record internal (30) and external (70) marks, and see total, percentage and grade.
- Register a new student and enrol them in every course of their semester in one transaction.
- Show results for all courses or one, and export them as CSV.
- Choose the server and database, and test the connection.

## Documents

| Document | Contents |
|---|---|
| [Installation](docs/INSTALL.md) | Requirements, database setup, running, troubleshooting |
| [Architecture](docs/ARCHITECTURE.md) | Layers, classes, entity relationship diagram, transactions |
| [Data dictionary](docs/DATA_DICTIONARY.md) | Every table, column, rule and stored procedure |
| [Walkthrough](docs/WALKTHROUGH.md) | Using the program, with screenshots |
| [Testing](docs/TESTING.md) | What the automated check does and what it does not |
| [Exercises](docs/EXERCISES.md) | Known limitations and work to try |

## Verification status

Compiled and run with the .NET 8 SDK (8.0.100) against SQL Server LocalDB 2019 on Windows 10, as a
compatibility check. The project file targets .NET 10, the course reference version, which has **not** been
verified. No Visual Studio designer or manual testing is claimed.
