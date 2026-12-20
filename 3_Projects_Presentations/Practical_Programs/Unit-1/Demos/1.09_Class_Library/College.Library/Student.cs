namespace College.Library
{
    // public: other assemblies (the console app) can use this class.
    public class Student
    {
        public string Name { get; set; }
        public int[] Marks { get; set; }

        public Student(string name, int[] marks)
        {
            Name = name;
            Marks = marks;
        }
    }
}
