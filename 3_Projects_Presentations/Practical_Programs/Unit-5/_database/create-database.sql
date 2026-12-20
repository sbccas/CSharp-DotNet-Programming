-- Creates the empty practice database if it is not there. Run school-setup.sql in it next.
-- sqlcmd -S "(localdb)\MSSQLLocalDB" -E -i create-database.sql
-- sqlcmd -S "(localdb)\MSSQLLocalDB" -E -d CS403_School -i school-setup.sql
IF DB_ID(N'CS403_School') IS NULL
    CREATE DATABASE CS403_School;
GO
