-- Stored procedures of the Student Management System. Error numbers from 50000 carry messages for the user.
IF DB_NAME() NOT LIKE N'CS403[_]%'
BEGIN
    RAISERROR(N'Use this script only in a CS403_ practice database.', 16, 1);
    SET NOEXEC ON;
END
GO
DROP PROCEDURE IF EXISTS dbo.usp_EnrollStudent;
DROP PROCEDURE IF EXISTS dbo.usp_SaveMarks;
DROP PROCEDURE IF EXISTS dbo.usp_DeleteStudent;
GO
CREATE PROCEDURE dbo.usp_EnrollStudent
    @StudentId INT, @CourseId INT, @EnrollmentId INT OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    IF NOT EXISTS (SELECT 1 FROM dbo.Students WHERE StudentId = @StudentId)
        THROW 50010, N'The student does not exist.', 1;
    IF NOT EXISTS (SELECT 1 FROM dbo.Courses WHERE CourseId = @CourseId)
        THROW 50011, N'The course does not exist.', 1;
    IF EXISTS (SELECT 1 FROM dbo.Enrollments WHERE StudentId = @StudentId AND CourseId = @CourseId)
        THROW 50012, N'The student is already enrolled in this course.', 1;
    INSERT INTO dbo.Enrollments (StudentId, CourseId) VALUES (@StudentId, @CourseId);
    SET @EnrollmentId = CAST(SCOPE_IDENTITY() AS INT);
END
GO
CREATE PROCEDURE dbo.usp_SaveMarks
    @EnrollmentId INT, @Internal DECIMAL(5,2), @External DECIMAL(5,2)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    IF @Internal IS NULL OR @External IS NULL OR @Internal NOT BETWEEN 0 AND 30 OR @External NOT BETWEEN 0 AND 70
        THROW 50020, N'Internal marks are 0 to 30 and external marks are 0 to 70.', 1;
    IF NOT EXISTS (SELECT 1 FROM dbo.Enrollments WHERE EnrollmentId = @EnrollmentId)
        THROW 50021, N'The enrolment does not exist.', 1;
    BEGIN TRANSACTION;
    UPDATE dbo.Marks WITH (UPDLOCK, SERIALIZABLE)
        SET InternalMarks = @Internal, ExternalMarks = @External
        WHERE EnrollmentId = @EnrollmentId;
    IF @@ROWCOUNT = 0
        INSERT INTO dbo.Marks (EnrollmentId, InternalMarks, ExternalMarks) VALUES (@EnrollmentId, @Internal, @External);
    COMMIT TRANSACTION;
END
GO
-- Removes a student with their marks and enrolments: all three deletes happen, or none.
CREATE PROCEDURE dbo.usp_DeleteStudent
    @StudentId INT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    BEGIN TRANSACTION;
    DELETE m FROM dbo.Marks AS m JOIN dbo.Enrollments AS e ON e.EnrollmentId = m.EnrollmentId WHERE e.StudentId = @StudentId;
    DELETE FROM dbo.Enrollments WHERE StudentId = @StudentId;
    DELETE FROM dbo.Students WHERE StudentId = @StudentId;
    IF @@ROWCOUNT = 0
        THROW 50030, N'The student does not exist.', 1;
    COMMIT TRANSACTION;
END
GO
