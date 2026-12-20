# Architecture

```
Forms and pages          MainForm, StudentsPage, CoursesPage, EnrollmentPage, ReportsPage, ConnectionDialog
        |  calls
Rules and models         Rules (validation, grading, CSV), Student, Course, Choice
        |
Data access              StudentRepository, CourseRepository, EnrollmentRepository, ConnectionSettings
        |  ADO.NET (Microsoft.Data.SqlClient)
SQL Server               tables, view vw_Results, stored procedures
```

The pages never contain SQL, and the repositories never touch a control. Each operation opens a connection,
does its work and closes it; the connection pool makes this cheap.

## Entity relationship diagram

```text
+-----------+ 1      many +---------------+ many      1 +----------+
| Students  |-------------|  Enrollments  |-------------| Courses  |
| StudentId |             |  EnrollmentId |             | CourseId |
| RollNo    |             |  StudentId FK |             | Code     |
+-----------+             |  CourseId  FK |             +----------+
                          +---------------+
                                  | 1
                                  | 0 or 1
                          +---------------+
                          |     Marks     |
                          |  EnrollmentId |
                          +---------------+
```

In words: one student has many enrolments, one course has many enrolments, and one enrolment has at most
one row of marks. Totals and grades are not stored. The view calculates the total and the program derives the
grade, so they can never disagree with the marks.

## Where transactions are used

| Operation | Why it must be all or nothing | Where |
|---|---|---|
| Register a student with courses | A student without the promised enrolments would be wrong | `StudentRepository.Register` (`SqlTransaction`) |
| Delete a student | Marks, enrolments and the student belong together | `dbo.usp_DeleteStudent` |
| Remove an enrolment | Its marks must go with it | `EnrollmentRepository.Remove` |
| Save marks | Update or insert must not be split | `dbo.usp_SaveMarks` |

## Data access styles shown

- Connected: `SqlCommand` with `ExecuteNonQuery` and `ExecuteScalar`.
- Disconnected: `SqlDataAdapter` filling a `DataTable` that is bound to a `DataGridView`.
- Stored procedures with input and output parameters.
