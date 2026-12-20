namespace College.Library
{
    public class GradeCalculator
    {
        public double Average(Student student)
        {
            int total = 0;
            foreach (int mark in student.Marks)
            {
                total = total + mark;
            }
            return (double)total / student.Marks.Length;
        }

        public string Grade(double average)
        {
            if (average >= 75) return "Distinction";
            if (average >= 60) return "First class";
            if (average >= 40) return "Pass";
            return "Fail";
        }
    }
}
