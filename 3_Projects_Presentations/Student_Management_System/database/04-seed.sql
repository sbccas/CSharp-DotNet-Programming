-- Fictional sample records. Run after 02-schema.sql on empty tables.
IF DB_NAME() NOT LIKE N'CS403[_]%'
BEGIN
    RAISERROR(N'Use this script only in a CS403_ practice database.', 16, 1);
    SET NOEXEC ON;
END
GO
INSERT INTO dbo.Courses (CourseCode, CourseName, Semester) VALUES
    (N'IT401', N'Sample course: Programming', 4),
    (N'IT402', N'Sample course: Databases', 4),
    (N'IT201', N'Sample course: Fundamentals', 2);
INSERT INTO dbo.Students (RollNo, FullName, City, Email, Semester, AdmissionDate) VALUES
    (101, N'Asha Patel', N'Surat', N'asha@example.com', 4, '2025-06-16'),
    (102, N'Ravi Shah', N'Navsari', NULL, 4, '2025-06-16'),
    (103, N'Neha Desai', N'Surat', N'neha@example.com', 2, '2026-06-15'),
    (104, N'Imran Khan', N'Bardoli', NULL, 4, '2025-06-17');
INSERT INTO dbo.Enrollments (StudentId, CourseId, EnrolledOn) VALUES
    (1, 1, '2026-01-05'), (1, 2, '2026-01-05'), (2, 1, '2026-01-05'), (3, 3, '2026-06-22');
INSERT INTO dbo.Marks (EnrollmentId, InternalMarks, ExternalMarks) VALUES
    (1, 26, 58), (2, 22, 41.5), (3, 15, 22);
GO
