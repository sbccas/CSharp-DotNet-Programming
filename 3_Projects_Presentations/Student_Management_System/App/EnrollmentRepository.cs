using System.Data;
using Microsoft.Data.SqlClient;

namespace StudentManagement
{
    internal sealed class EnrollmentRepository
    {
        /// <summary>Results of one student or one course; 0 means all. The Grade column is added in memory.</summary>
        public DataTable Results(int studentId, int courseId)
        {
            using SqlDataAdapter adapter = new SqlDataAdapter(
                @"SELECT EnrollmentId, RollNo, FullName, CourseCode, CourseName, InternalMarks, ExternalMarks, Total
                  FROM dbo.vw_Results
                  WHERE (@StudentId = 0 OR StudentId = @StudentId) AND (@CourseId = 0 OR CourseId = @CourseId)
                  ORDER BY CourseCode, RollNo", ConnectionSettings.Current);
            adapter.SelectCommand!.Parameters.Add("@StudentId", SqlDbType.Int).Value = studentId;
            adapter.SelectCommand.Parameters.Add("@CourseId", SqlDbType.Int).Value = courseId;
            DataTable table = new DataTable();
            adapter.Fill(table);
            table.Columns.Add("Grade", typeof(string));
            foreach (DataRow row in table.Rows)
            {
                row["Grade"] = row["Total"] is decimal total ? Rules.Grade(total) : "Pending";
            }

            table.AcceptChanges();
            return table;
        }

        public void Enrol(int studentId, int courseId)
        {
            using SqlConnection connection = new SqlConnection(ConnectionSettings.Current);
            using SqlCommand command = new SqlCommand("dbo.usp_EnrollStudent", connection) { CommandType = CommandType.StoredProcedure };
            command.Parameters.Add("@StudentId", SqlDbType.Int).Value = studentId;
            command.Parameters.Add("@CourseId", SqlDbType.Int).Value = courseId;
            command.Parameters.Add("@EnrollmentId", SqlDbType.Int).Direction = ParameterDirection.Output;
            connection.Open();
            command.ExecuteNonQuery();
        }

        /// <summary>Removes an enrolment and its marks together.</summary>
        public void Remove(int enrollmentId)
        {
            using SqlConnection connection = new SqlConnection(ConnectionSettings.Current);
            connection.Open();
            using SqlTransaction transaction = connection.BeginTransaction();
            foreach (string sql in new[]
            {
                "DELETE FROM dbo.Marks WHERE EnrollmentId = @Id",
                "DELETE FROM dbo.Enrollments WHERE EnrollmentId = @Id"
            })
            {
                using SqlCommand command = new SqlCommand(sql, connection, transaction);
                command.Parameters.Add("@Id", SqlDbType.Int).Value = enrollmentId;
                command.ExecuteNonQuery();
            }

            transaction.Commit();
        }

        public void SaveMarks(int enrollmentId, decimal internalMarks, decimal externalMarks)
        {
            using SqlConnection connection = new SqlConnection(ConnectionSettings.Current);
            using SqlCommand command = new SqlCommand("dbo.usp_SaveMarks", connection) { CommandType = CommandType.StoredProcedure };
            command.Parameters.Add("@EnrollmentId", SqlDbType.Int).Value = enrollmentId;
            Marks(command, "@Internal", internalMarks);
            Marks(command, "@External", externalMarks);
            connection.Open();
            command.ExecuteNonQuery();
        }

        private static void Marks(SqlCommand command, string name, decimal value)
        {
            SqlParameter parameter = command.Parameters.Add(name, SqlDbType.Decimal);
            parameter.Precision = 5;
            parameter.Scale = 2;
            parameter.Value = value;
        }
    }
}
