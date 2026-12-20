-- CS403 practice database: tables, seed rows and stored procedures for the Unit 5 programs.
-- All names and marks are invented. Never run this against a database that holds real records.
-- It removes and recreates its own tables, so it refuses to run in any database whose name does not start with CS403_.
IF DB_NAME() NOT LIKE N'CS403[_]%'
BEGIN
    RAISERROR(N'Run this script only in a practice database whose name starts with CS403_.', 16, 1);
    SET NOEXEC ON;
END
GO
DROP PROCEDURE IF EXISTS dbo.usp_StudentsByCity;
DROP PROCEDURE IF EXISTS dbo.usp_AddStudent;
DROP PROCEDURE IF EXISTS dbo.usp_DepartmentCount;
DROP PROCEDURE IF EXISTS dbo.usp_TransferFee;
DROP TABLE IF EXISTS dbo.Student;
DROP TABLE IF EXISTS dbo.Department;
DROP TABLE IF EXISTS dbo.Account;
GO
CREATE TABLE dbo.Department
(
    DepartmentId   INT          NOT NULL CONSTRAINT PK_Department PRIMARY KEY,
    DepartmentName NVARCHAR(40) NOT NULL CONSTRAINT UQ_Department_Name UNIQUE
);
CREATE TABLE dbo.Student
(
    StudentId    INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Student PRIMARY KEY,
    RollNo       INT           NOT NULL CONSTRAINT UQ_Student_RollNo UNIQUE CONSTRAINT CK_Student_RollNo CHECK (RollNo > 0),
    FullName     NVARCHAR(60)  NOT NULL,
    City         NVARCHAR(40)  NULL,
    Semester     INT           NOT NULL CONSTRAINT CK_Student_Semester CHECK (Semester BETWEEN 1 AND 6),
    Marks        DECIMAL(5,2)  NULL     CONSTRAINT CK_Student_Marks CHECK (Marks BETWEEN 0 AND 100),
    DepartmentId INT           NOT NULL CONSTRAINT FK_Student_Department REFERENCES dbo.Department (DepartmentId)
);
CREATE TABLE dbo.Account
(
    AccountId INT           NOT NULL CONSTRAINT PK_Account PRIMARY KEY,
    Holder    NVARCHAR(60)  NOT NULL,
    Balance   DECIMAL(10,2) NOT NULL CONSTRAINT CK_Account_Balance CHECK (Balance >= 0)
);
GO
INSERT INTO dbo.Department (DepartmentId, DepartmentName)
VALUES (1, N'Information Technology'), (2, N'Computer Applications'), (3, N'Commerce');
INSERT INTO dbo.Student (RollNo, FullName, City, Semester, Marks, DepartmentId)
VALUES (101, N'Asha Patel',  N'Surat',   4, 78.50, 1),
       (102, N'Ravi Shah',   N'Navsari', 4, 64.00, 1),
       (103, N'Neha Desai',  N'Surat',   2, 91.00, 2),
       (104, N'Imran Khan',  N'Bardoli', 4, NULL,  2),
       (105, N'Meena Joshi', NULL,       6, 55.25, 3),
       (106, N'Kiran Modi',  N'Surat',   2, 38.00, 3);
INSERT INTO dbo.Account (AccountId, Holder, Balance)
VALUES (1, N'Student wallet: Asha', 500.00), (2, N'Library account', 0.00);
GO
CREATE PROCEDURE dbo.usp_StudentsByCity
    @City NVARCHAR(40)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT RollNo, FullName, City, Marks FROM dbo.Student WHERE City = @City ORDER BY RollNo;
END
GO
CREATE PROCEDURE dbo.usp_AddStudent
    @RollNo       INT,
    @FullName     NVARCHAR(60),
    @City         NVARCHAR(40),
    @Semester     INT,
    @Marks        DECIMAL(5,2),
    @DepartmentId INT,
    @NewId        INT OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO dbo.Student (RollNo, FullName, City, Semester, Marks, DepartmentId)
    VALUES (@RollNo, @FullName, @City, @Semester, @Marks, @DepartmentId);
    SET @NewId = CAST(SCOPE_IDENTITY() AS INT);
END
GO
CREATE PROCEDURE dbo.usp_DepartmentCount
    @DepartmentId INT,
    @Total        INT OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT @Total = COUNT(*) FROM dbo.Student WHERE DepartmentId = @DepartmentId;
    RETURN CASE WHEN EXISTS (SELECT 1 FROM dbo.Department WHERE DepartmentId = @DepartmentId) THEN 0 ELSE 1 END;
END
GO
CREATE PROCEDURE dbo.usp_TransferFee
    @FromAccount INT,
    @ToAccount   INT,
    @Amount      DECIMAL(10,2)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    IF @Amount <= 0 THROW 50001, N'The amount must be greater than zero.', 1;
    BEGIN TRANSACTION;
        UPDATE dbo.Account SET Balance = Balance - @Amount WHERE AccountId = @FromAccount;
        IF @@ROWCOUNT <> 1 THROW 50002, N'The source account does not exist.', 1;
        UPDATE dbo.Account SET Balance = Balance + @Amount WHERE AccountId = @ToAccount;
        IF @@ROWCOUNT <> 1 THROW 50003, N'The target account does not exist.', 1;
    COMMIT TRANSACTION;
END
GO
SET NOEXEC OFF;
GO
