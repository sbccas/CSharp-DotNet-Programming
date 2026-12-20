namespace StudentManagement
{
    internal sealed record Student(int StudentId, int RollNo, string FullName, string? City, string? Email, int Semester, DateTime AdmissionDate);

    internal sealed record Course(int CourseId, string CourseCode, string CourseName, int Semester);

    /// <summary>An item of a ComboBox: the text is shown, the id is used.</summary>
    internal sealed record Choice(int Id, string Text)
    {
        public override string ToString() => Text;
    }
}
