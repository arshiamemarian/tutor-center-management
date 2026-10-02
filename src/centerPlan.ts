import { Result } from "./result";

/**
 * the status of a student, either enrolled, stopped all tutoring with the centre,
 * or paused for a timespan and will resume in future
 */
export type Status = "enrolled" | "active" | "paused";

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
 * post-conditions:
 * the result will satisfy student invariants
 *
 */
export function makeStudent(name: string, grade: number, subject: Subject, status: Status): Result<Student, string> {
	if (name.length < 1) {
		return { ok: false, error: "name of student has to be at least one letter or longer" };
	}
	if (grade > 12 || grade < 1 || grade % 1 !== 0) {
		return { ok: false, error: "grade has to be whole number between 1 adn 12(inclusive)" };
	}
	if (subject !== "math" && subject !== "reading" && subject !== "science") {
		return { ok: false, error: "subject has satisfy subject type invariant and be one of reading, math or scince" };
	}
	if (status !== "enrolled" && status !== "active" && status !== "paused") {
		return { ok: false, error: "status has satisfy status type invariant and be one of paused, active or enrolled" };
	} else {
		return { ok: true, value: { name: name, subject: subject, grade: grade, status: status } };
	}
}
