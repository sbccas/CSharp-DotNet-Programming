using System.Data;
using Microsoft.Data.SqlClient;

namespace StudentManagement
{
    /// <summary>All SQL about students. Every value from the screen travels as a parameter.</summary>
    internal sealed class StudentRepository
    {
        public DataTable Search(string text, int semester)
        {
            using SqlDataAdapter adapter = new SqlDataAdapter(
                @"SELECT StudentId, RollNo, FullName, City, Email, Semester, AdmissionDate
                  FROM dbo.Students
                  WHERE (@Pattern = N'%%' OR FullName LIKE @Pattern OR CONVERT(NVARCHAR(12), RollNo) LIKE @Pattern)
                    AND (@Semester = 0 OR Semester = @Semester)
                  ORDER BY RollNo", ConnectionSettings.Current);
            string escaped = text.Trim().Replace("[", "[[]").Replace("%", "[%]").Replace("_", "[_]");
            adapter.SelectCommand!.Parameters.Add("@Pattern", SqlDbType.NVarChar, 200).Value = "%" + escaped + "%";
            adapter.SelectCommand.Parameters.Add("@Semester", SqlDbType.Int).Value = semester;
            DataTable table = new DataTable();
            adapter.Fill(table);
            return table;
        }

        public int Insert(Student student)
        {
            using SqlConnection connection = Open();
            return Insert(student, connection, null);
        }

        /// <summary>
        /// Adds the student and enrols them in every course of their semester in ONE transaction.
        /// If there is no course, or anything fails, nothing is saved.
        /// </summary>
        public int Register(Student student)
        {
            using SqlConnection connection = Open();
            using SqlTransaction transaction = connection.BeginTransaction();
            int id = Insert(student, connection, transaction);
            using SqlCommand enrol = new SqlCommand(
                @"INSERT INTO dbo.Enrollments (StudentId, CourseId)
                  SELECT @StudentId, CourseId FROM dbo.Courses WHERE Semester = @Semester", connection, transaction);
            enrol.Parameters.Add("@StudentId", SqlDbType.Int).Value = id;
            enrol.Parameters.Add("@Semester", SqlDbType.Int).Value = student.Semester;
            int courses = enrol.ExecuteNonQuery();
            if (courses == 0)
            {
                transaction.Rollback();
                throw new InvalidOperationException($"Semester {student.Semester} has no courses, so nothing was saved.");
            }

            transaction.Commit();
            return courses;
        }

        public bool Update(Student student)
        {
            using SqlConnection connection = Open();
            using SqlCommand command = new SqlCommand(
                @"UPDATE dbo.Students SET RollNo = @RollNo, FullName = @FullName, City = @City, Email = @Email,
                         Semester = @Semester, AdmissionDate = @AdmissionDate
                  WHERE StudentId = @StudentId", connection);
            Add(command, student);
            command.Parameters.Add("@StudentId", SqlDbType.Int).Value = student.StudentId;
            return command.ExecuteNonQuery() == 1;
        }

        public void Delete(int studentId)
        {
            using SqlConnection connection = Open();
            using SqlCommand command = new SqlCommand("dbo.usp_DeleteStudent", connection) { CommandType = CommandType.StoredProcedure };
            command.Parameters.Add("@StudentId", SqlDbType.Int).Value = studentId;
            command.ExecuteNonQuery();
        }

        private static int Insert(Student student, SqlConnection connection, SqlTransaction? transaction)
        {
            using SqlCommand command = new SqlCommand(
                @"INSERT INTO dbo.Students (RollNo, FullName, City, Email, Semester, AdmissionDate)
                  VALUES (@RollNo, @FullName, @City, @Email, @Semester, @AdmissionDate);
                  SELECT CAST(SCOPE_IDENTITY() AS INT);", connection, transaction);
            Add(command, student);
            return (int)command.ExecuteScalar()!;
        }

        private static void Add(SqlCommand command, Student student)
        {
            command.Parameters.Add("@RollNo", SqlDbType.Int).Value = student.RollNo;
            command.Parameters.Add("@FullName", SqlDbType.NVarChar, 60).Value = student.FullName;
            command.Parameters.Add("@City", SqlDbType.NVarChar, 40).Value = (object?)student.City ?? DBNull.Value;
            command.Parameters.Add("@Email", SqlDbType.NVarChar, 80).Value = (object?)student.Email ?? DBNull.Value;
            command.Parameters.Add("@Semester", SqlDbType.Int).Value = student.Semester;
            command.Parameters.Add("@AdmissionDate", SqlDbType.Date).Value = student.AdmissionDate.Date;
        }

        private static SqlConnection Open()
        {
            SqlConnection connection = new SqlConnection(ConnectionSettings.Current);
            connection.Open();
            return connection;
        }
    }
}
