# Installation

## Requirements

- Windows with the .NET 10 SDK (the reference version), or Visual Studio with the "Desktop development with C#" workload.
- SQL Server LocalDB, SQL Server Express or a full edition, version 2016 or later.
- Permission to create a database on that server with your Windows account.

To use the .NET 8 SDK instead, change `net10.0-windows` to `net8.0-windows` in the project file.

## Create the database

Run these from the `database` folder. For SQL Server Express replace the server name with `.\SQLEXPRESS`.

```
sqlcmd -S "(localdb)\MSSQLLocalDB" -E -i 01-create-database.sql
sqlcmd -S "(localdb)\MSSQLLocalDB" -E -d CS403_StudentManagement -i 02-schema.sql
sqlcmd -S "(localdb)\MSSQLLocalDB" -E -d CS403_StudentManagement -i 03-procedures.sql
sqlcmd -S "(localdb)\MSSQLLocalDB" -E -d CS403_StudentManagement -i 04-seed.sql
```

You can also open the scripts in SQL Server Management Studio and run them in the same order.
An old `sqlcmd` may not understand the `(localdb)` name; use the one installed with a current ODBC driver.

**Warning:** `02-schema.sql` drops the four tables before creating them. Running it again removes all records.
The scripts refuse to run in a database whose name does not start with `CS403_`.

## Run the program

```
dotnet run --project App
```

## Choosing the server

The default is `(localdb)\MSSQLLocalDB`, database `CS403_StudentManagement`. Change it with
**File, Connection...**, which saves two lines in `connection-settings.txt` beside the program. The
`CS403_CONNECTION` environment variable, if set, takes priority over that file.

The connection dialog uses Windows authentication only, so no user name or password is stored.

## Troubleshooting

| Message | Likely reason |
|---|---|
| The database is not set up | Scripts 02 and 03 were not run in this database. |
| The database was not found | Script 01 was not run, or the database name is wrong. |
| Database error 53 or -1 | The server name is wrong or the service is stopped. |
| A certificate error | A remote server without a trusted certificate. Ask the administrator to install one; do not switch checking off for real data. |
