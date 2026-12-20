-- Tables and view of the Student Management System (fictional data only).
-- It DROPS and recreates these objects, so all records are lost. It refuses to run in a database whose
-- name does not start with CS403_. SQL Server 2016 or later.
IF DB_NAME() NOT LIKE N'CS403[_]%'
BEGIN
    RAISERROR(N'Use this script only in a CS403_ practice database.', 16, 1);
    SET NOEXEC ON;
END
GO
DROP VIEW IF EXISTS dbo.vw_Results;
DROP TABLE IF EXISTS dbo.Marks;
DROP TABLE IF EXISTS dbo.Enrollments;
DROP TABLE IF EXISTS dbo.Courses;
DROP TABLE IF EXISTS dbo.Students;
GO
CREATE TABLE dbo.Students
(
    StudentId     INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Students PRIMARY KEY,
    RollNo        INT NOT NULL CONSTRAINT UQ_Students_RollNo UNIQUE
                      CONSTRAINT CK_Students_RollNo CHECK (RollNo > 0),
    FullName      NVARCHAR(60) NOT NULL CONSTRAINT CK_Students_Name CHECK (LEN(LTRIM(RTRIM(FullName))) > 0),
    City          NVARCHAR(40) NULL,
    Email         NVARCHAR(80) NULL,
    Semester      INT NOT NULL CONSTRAINT CK_Students_Semester CHECK (Semester BETWEEN 1 AND 6),
    AdmissionDate DATE NOT NULL
);
CREATE TABLE dbo.Courses
(
    CourseId   INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Courses PRIMARY KEY,
    CourseCode NVARCHAR(10) NOT NULL CONSTRAINT UQ_Courses_Code UNIQUE,
    CourseName NVARCHAR(80) NOT NULL,
    Semester   INT NOT NULL CONSTRAINT CK_Courses_Semester CHECK (Semester BETWEEN 1 AND 6)
);
CREATE TABLE dbo.Enrollments
(
    EnrollmentId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Enrollments PRIMARY KEY,
    StudentId    INT NOT NULL CONSTRAINT FK_Enrollments_Students REFERENCES dbo.Students (StudentId),
    CourseId     INT NOT NULL CONSTRAINT FK_Enrollments_Courses REFERENCES dbo.Courses (CourseId),
    EnrolledOn   DATE NOT NULL CONSTRAINT DF_Enrollments_On DEFAULT (CAST(GETDATE() AS DATE)),
    CONSTRAINT UQ_Enrollments UNIQUE (StudentId, CourseId)
);
-- One row of marks for one enrolment: internal out of 30, external out of 70 (an example scheme).
CREATE TABLE dbo.Marks
(
    EnrollmentId  INT NOT NULL CONSTRAINT PK_Marks PRIMARY KEY
                      CONSTRAINT FK_Marks_Enrollments REFERENCES dbo.Enrollments (EnrollmentId),
    InternalMarks DECIMAL(5,2) NOT NULL CONSTRAINT CK_Marks_Internal CHECK (InternalMarks BETWEEN 0 AND 30),
    ExternalMarks DECIMAL(5,2) NOT NULL CONSTRAINT CK_Marks_External CHECK (ExternalMarks BETWEEN 0 AND 70)
);
GO
CREATE VIEW dbo.vw_Results AS
SELECT e.EnrollmentId, s.StudentId, s.RollNo, s.FullName, c.CourseId, c.CourseCode, c.CourseName,
       m.InternalMarks, m.ExternalMarks, m.InternalMarks + m.ExternalMarks AS Total
FROM dbo.Enrollments AS e
JOIN dbo.Students AS s ON s.StudentId = e.StudentId
JOIN dbo.Courses AS c ON c.CourseId = e.CourseId
LEFT JOIN dbo.Marks AS m ON m.EnrollmentId = e.EnrollmentId;
GO
