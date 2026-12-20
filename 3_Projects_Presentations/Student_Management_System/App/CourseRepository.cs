using System.Data;
using Microsoft.Data.SqlClient;

namespace StudentManagement
{
    internal sealed class CourseRepository
    {
        public DataTable All()
        {
            using SqlDataAdapter adapter = new SqlDataAdapter(
                "SELECT CourseId, CourseCode, CourseName, Semester FROM dbo.Courses ORDER BY CourseCode",
                ConnectionSettings.Current);
            DataTable table = new DataTable();
            adapter.Fill(table);
            return table;
        }

        /// <summary>Courses for a ComboBox, read forward once with a DataReader.</summary>
        public List<Choice> Choices()
        {
            List<Choice> choices = new List<Choice>();
            using SqlConnection connection = new SqlConnection(ConnectionSettings.Current);
            using SqlCommand command = new SqlCommand("SELECT CourseId, CourseCode, CourseName FROM dbo.Courses ORDER BY CourseCode", connection);
            connection.Open();
            using SqlDataReader reader = command.ExecuteReader();
            while (reader.Read())
            {
                choices.Add(new Choice(reader.GetInt32(0), $"{reader.GetString(1)} {reader.GetString(2)}"));
            }

            return choices;
        }

        public void Save(Course course)
        {
            using SqlConnection connection = new SqlConnection(ConnectionSettings.Current);
            using SqlCommand command = new SqlCommand(
                course.CourseId == 0
                    ? "INSERT INTO dbo.Courses (CourseCode, CourseName, Semester) VALUES (@Code, @Name, @Semester)"
                    : "UPDATE dbo.Courses SET CourseCode = @Code, CourseName = @Name, Semester = @Semester WHERE CourseId = @Id",
                connection);
            command.Parameters.Add("@Code", SqlDbType.NVarChar, 10).Value = course.CourseCode;
            command.Parameters.Add("@Name", SqlDbType.NVarChar, 80).Value = course.CourseName;
            command.Parameters.Add("@Semester", SqlDbType.Int).Value = course.Semester;
            command.Parameters.Add("@Id", SqlDbType.Int).Value = course.CourseId;
            connection.Open();
            command.ExecuteNonQuery();
        }

        /// <summary>The foreign key refuses to delete a course that has enrolments.</summary>
        public void Delete(int courseId)
        {
            using SqlConnection connection = new SqlConnection(ConnectionSettings.Current);
            using SqlCommand command = new SqlCommand("DELETE FROM dbo.Courses WHERE CourseId = @Id", connection);
            command.Parameters.Add("@Id", SqlDbType.Int).Value = courseId;
            connection.Open();
            command.ExecuteNonQuery();
        }
    }
}
