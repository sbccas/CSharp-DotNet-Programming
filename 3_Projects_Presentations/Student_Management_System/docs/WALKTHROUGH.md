# Walkthrough

The pictures were taken by the automated check from fictional data in a temporary database.

## Students

![Students tab](./screenshots/students.png)

1. Press **New**, fill in roll number, name and semester, and press **Save**.
2. Tick **Enrol in this semester's courses** to register and enrol in one step. If the semester has no
   course, nothing is saved.
3. Select a row to edit it, then press **Save**.
4. Type part of a name or roll number and press **Search**; **Clear** shows everyone.
5. **Delete** asks first and then removes the student with their enrolments and marks.

Try a name containing an apostrophe. It is stored as typed, because values travel as parameters.

## Courses

![Courses tab](./screenshots/courses.png)

Add or change a course on the right. Deleting a course that has enrolments is refused by the foreign key.

## Enrolment and marks

![Enrolment and marks tab](./screenshots/enrolment.png)

Choose a student and a course and press **Enrol**. Select an enrolment, type the two marks and watch the total,
percentage and grade, then press **Save marks**.

## Reports

![Reports tab](./screenshots/reports.png)

Choose all courses or one and press **Show**. **Export CSV...** writes the rows to a file. Text that starts
with `=`, `+`, `-` or `@` is prefixed with an apostrophe so that a spreadsheet does not run it as a formula.

## Menu and status bar

**File** holds the connection dialog, Refresh (F5) and Exit. **Records** starts a new student. The status bar
at the bottom reports what happened, including database errors in plain words.
