CentrePlan API

The centre plan API provides users oppurtnity to manage students in a learing centre or entreperise. Users can view students who share same subject, enroll new students, search for specfic students and change a student's status.

### GET /health

checks if the programm is fncitoning 


* Success: `200` with `{ ok: true, service: string }`.

### GET /students?subject={subject}

Returns one item.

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

