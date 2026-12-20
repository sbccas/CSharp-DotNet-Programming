-- Creates the empty database of the Student Management System. Run the other scripts inside it, in order.
-- sqlcmd -S "(localdb)\MSSQLLocalDB" -E -i 01-create-database.sql
-- sqlcmd -S "(localdb)\MSSQLLocalDB" -E -d CS403_StudentManagement -i 02-schema.sql
-- sqlcmd -S "(localdb)\MSSQLLocalDB" -E -d CS403_StudentManagement -i 03-procedures.sql
-- sqlcmd -S "(localdb)\MSSQLLocalDB" -E -d CS403_StudentManagement -i 04-seed.sql
IF DB_ID(N'CS403_StudentManagement') IS NULL
    CREATE DATABASE CS403_StudentManagement;
GO
