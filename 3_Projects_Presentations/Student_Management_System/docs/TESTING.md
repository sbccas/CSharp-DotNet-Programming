# Testing

The check in `Harness/` shows the real form, operates its controls by code, answers the message boxes and
compares the printed result with `expected-output.txt`. It also reads the database directly, so a message on
the screen is not taken as proof. Each run creates a database named `CS403_Test_<random>` and drops it.

From the `website` folder of the repository:

```
set C403_TEST_SERVER=(localdb)\MSSQLLocalDB
node scripts/verify-winforms.mjs --db --tfm=net8.0 --strict --only=Student_Management
```

Covered: creating the schema and seed data, connection test (success and unknown database), add, update,
search, filter, delete with No and Yes, duplicate roll number and course code, invalid input, text containing
SQL, transaction commit and rollback, enrolment and duplicate enrolment, marks limits, stored procedure errors,
foreign key refusal, grid binding, report summary, CSV export, menu actions, start and exit.

Not covered: manual use with mouse and keyboard, high-DPI screens, screen readers, two users at once, a remote
server, SQL Server Express, the .NET 10 SDK, and the Visual Studio designer (the forms are written in code).
