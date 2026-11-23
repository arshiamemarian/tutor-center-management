CentrePlan API

The centre plan API provides users oppurtnity to manage students in a learing centre or entreperise. Users can view students who share same subject, enroll new students, search for specfic students and change a student's status.

### GET /health

checks if the programm is fncitoning 


* Success: `200` with `{ ok: true, service: string }`.

### GET /students/:name

Returns one student and their information(grade,name,subject).

* Parameters: name (path), is the student's name
* Success: `200` with `{name: string, grade: number, subject: Subject, status:Status }`.
* Errors:
* `404` when such a student does not exist

### GET /students?subject={subject}

Returns an array of students who study the same subject.

* Parameters: `subject` has to be one of math, reading or scince.
* Success: `200` with `{name: string, grade: number, subject: Subject, status:Status }`.
* Errors:
* `400` `{ error: "subject does not satisfy Subject invariants" }` when subject does not meet the invariant.

### POST /students

enrolls a new student into a centreplan.

* Parameters: `{name: string, grade: number, subject: Subject, status:Status }`.
* Success: `201` with the enrolled students information`{name: string, grade: number, subject: Subject, status:Status }`.
* Errors:
* `400` when the request is malformed, holds invalid student information, the centre is full, or the student is already enrolled.
* `500` when saving CentrePlan fails

### PUT / students //status

Changes the status of a student

* Parameters:name (path) the student's name
* Status: string , accepted values: active, paused, stopped

* Success: `200` with the updated students information`{name: string, grade: number, subject: Subject, status:Status }`.
* Errors:
* `400` when the request is malformed, holds invalid student information, the new and current status are same, or student was not found.
* `500` when saving CentrePlan fails

### DELETE / students /:name

removes a student from the CentrePlan

* Parameters:name (path) the student's name that needs to be removed

* Success: `200` with the a message (string) indicating the student was removed succsefully

* Errors:
* `404` when there are no students found with such a name in the CentrePlan(studenList).
* `500` when saving CentrePlan cannnot be completed,  with an error message stating the reason of failure.

### GET / students /count

returns the totall number of currently enrolled studnets in a centreplan (student list)

* Parameters:name (path) the student's name that needs to be removed

* Success: `200` with the {coutn: nummber}

* Errors:
* `400` when the centreplan's studentlist is empty with an error message stating that there are no enrolled


