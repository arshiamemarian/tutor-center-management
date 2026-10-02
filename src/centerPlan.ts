import { Result } from "./result";

/**
 * the status of a student, either enrolled, stopped all tutoring with the centre,
 * or paused for a timespan and will resume in future
 */
export type Status = "stopped" | "active" | "paused";

/**
 * the subject a  student is studying has to be one of math, science or reading
 */
export type Subject = "math" | "reading" | "science";

/**
 * a student record, information sheet, containing their name, subject, grade, status
 * Invariants:
 * name has to be a string with length >=1
 * grade has to be a whole number from 1 to 12 (inclusive)
 * subject has to satisfy Type Subject invariants
 * Status has to satisfy type Status invariants
 */

export type Student = {
	name: string;
	subject: Subject;
	grade: number;
	status: Status;
};

/**
 * A CentrePlan that is developed for a edecutional centre day
 * Invariants:
 * TutorNo has to be whole number equalt to or bigger than 0
 * length StudentList <= (TutorNo *3)
 */
export type CentrePlan = {
	tutorNo: number;
	studentList: Student[];
};

/**
 * Creats a new student satisfying the Student type invariants
 *
 * pre-conditions:
 * name has to be a string with length >=1
 * grade has to be a whole number from 1 to 12 (inclusive)
 * subject has to satisfy Type Subject invariants
 * Status has to satisfy type Status invariants
 *
 * post-conditions:n
 * the result will satisfy student invariants
 *
 * @param name a string with length at least 0 zero specfiing the students name
 * @param grade the students grade has to be whole number from 0-12 inclusive
 * @param subject the subject student will be tutored in has to satisfy Subject type invariant
 * @param status the status of the student, has to satisfy status type invariants
 * @returns Student a student under type student with name, grade, subject and status
 */

export function makeStudent(name: string, grade: number, subject: Subject, status: Status): Result<Student, string> {
	if (name.length < 1) {
		return { ok: false, error: "name of student has to be at least one letter or longer" };
	}
	if (grade > 12 || grade < 1 || grade % 1 !== 0) {
		return { ok: false, error: "grade has to be whole number between 1 adn 12(inclusive)" };
	} else {
		return { ok: true, value: { name: name, subject: subject, grade: grade, status: status } };
	}
}

/**
 * creats a new centerPlan satisfying the type invariants
 *
 * pre-conditions:
 * TutorNo has to be whole number equalt to or bigger than 0
 * length StudentList <= (TutorNo *3)
 *
 * post-conditions:n
 * the result will satisfy student invariants
 *
 * @param tutorNo the number of tutors in that Center plan
 * @param studentList the list of students that are trivially enrolled as the centrePlan is created
 * @returns centrePlan a centrePlan satisfying the type invariants
 *
 */
export function makeCentrePlan(tutorNo: number, studentList: Student[]): Result<CentrePlan, string> {
	const thTreshold: number = tutorNo * 3;
	if (tutorNo < 0 || tutorNo % 1 !== 0) {
		return { ok: false, error: "The number of tutors has to be whole number equal to or bigger than 0" };
	}
	if (studentList.length > thTreshold) {
		return {
			ok: false,
			error:
				"The number of studednts exceeds the tutors handilng tresh hold(each tutor can handle at amx three students)",
		};
	} else {
		return { ok: true, value: { tutorNo: tutorNo, studentList: studentList } };
	}
}

/**
 * allows the user to see the lsit of students of a CenterPlan that share the same subject
 *
 * @param CentrePlan a centre plan to check its studentlist
 * @param subject the subject that students share togather
 * @returns StudentList the list of studentys in a centreplan that share the same subject
 */
export function viewBySubject(centerPlan: CentrePlan, subject: Subject): Result<Student[], string> {
	if (centerPlan.studentList.length === 0) {
		return {
			ok: false,
			error: "The studentList is empty and therfore cannot be filtred for students with same subject",
		};
	} else {
		return {
			ok: true,
			value: centerPlan.studentList.filter((s: Student) => {
				return s.subject === subject;
			}),
		};
	}
}
/**
 * enrolls a new student into a Centreplan 
 * 
 * invariants: 
 * can't enroll a student if it exceed tutor handle treshhold
 * 
 */
