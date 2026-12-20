# Data dictionary

## Students

| Column | Type | Rules |
|---|---|---|
| StudentId | int, identity | Primary key |
| RollNo | int | Required, unique, above zero |
| FullName | nvarchar(60) | Required, not blank |
| City | nvarchar(40) | Optional |
| Email | nvarchar(80) | Optional; the form checks its shape |
| Semester | int | 1 to 6 |
| AdmissionDate | date | Required; the form refuses a future date |

## Courses

| Column | Type | Rules |
|---|---|---|
| CourseId | int, identity | Primary key |
| CourseCode | nvarchar(10) | Required, unique |
| CourseName | nvarchar(80) | Required |
| Semester | int | 1 to 6 |

## Enrollments

| Column | Type | Rules |
|---|---|---|
| EnrollmentId | int, identity | Primary key |
| StudentId | int | Foreign key to Students |
| CourseId | int | Foreign key to Courses; a student has a course only once |
| EnrolledOn | date | Defaults to the day of enrolment |

## Marks

| Column | Type | Rules |
|---|---|---|
| EnrollmentId | int | Primary key and foreign key to Enrollments |
| InternalMarks | decimal(5,2) | 0 to 30 |
| ExternalMarks | decimal(5,2) | 0 to 70 |

## View and procedures

| Object | Purpose | Errors raised |
|---|---|---|
| vw_Results | Enrolments with student, course, marks and total | |
| usp_EnrollStudent | Enrols a student, returns the new id | 50010, 50011, 50012 |
| usp_SaveMarks | Inserts or updates marks | 50020, 50021 |
| usp_DeleteStudent | Deletes a student with marks and enrolments | 50030 |

## Example grade bands

| Total out of 100 | Grade |
|---|---|
| 75 and above | Distinction |
| 60 to below 75 | First class |
| 50 to below 60 | Second class |
| 40 to below 50 | Pass |
| below 40 | Fail |
| no marks | Pending |
