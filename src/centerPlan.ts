import { string } from "zod";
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
 * @returns a student under type student with name, grade, subject and status or an error stating why it could not be completed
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
 * @returns a centrePlan satisfying the type invariants or an error stating why it was not doable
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
 * @returns StudentList the list of students in a centreplan that share the same subject or an error stating why it was not done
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
 * can't enroll a student that is already in the centreplan
 *
 * @param student a student that needs to be enrolled
 * @param centrePlan the centreplan that the student will be enrolled
 * @returns the updated centreplan with new student or an error stating why operation was not succseful
 */
export function enrollStudent(student: Student, centerPlan: CentrePlan): Result<CentrePlan, string> {
	const exist: Student | undefined = centerPlan.studentList.find((s: Student) => s.name === student.name);
	const thTreshold: number = centerPlan.tutorNo * 3;
	if (exist !== undefined) {
		return {
			ok: false,
			error: "this student is already enrolled in this centreplan",
		};
	}
	if (centerPlan.studentList.length + 1 > thTreshold) {
		return {
			ok: false,
			error: "enrolling a new student exceeds the tutor handling treshold, each tutor can handle 3 students at max",
		};
	} else {
		const copy: Student[] = centerPlan.studentList.slice();
		copy.push(student);
		return {
			ok: true,
			value: {
				tutorNo: centerPlan.tutorNo,
				studentList: copy,
			},
		};
	}
}
/**
 * searches for a student in the centreplan, produces an error if not found
 *
 * @param name a student name that needs to be searched across the centreplan student list
 * @param Centreplan the centrplan that will be searched through
 * @returns the student if they were in the centreplan or an error stating that they were not in the centreplan
 */
export function findStudent(name: string, centrePlan: CentrePlan): Result<Student, string> {
	const ans: Student | undefined = centrePlan.studentList.find((s: Student) => s.name === name);
	if (ans === undefined) {
		return {
			ok: false,
			error: "such a student is not enrolled in the input centreplan",
		};
	} else {
		return {
			ok: true,
			value: ans,
		};
	}
}
/**
 * changes status of a specific student in the cntreplan or an error if the current and new status is simmilar
 *
 * @param name a student name that their status needs to be modified
 * @param newstat the new state of status that students status needs to be change too
 * @param centerPlan the centreplan in which the mentioned students status should change
 * @returns the new centreplan with the status of just the mentioned student chnaged to new status or an
 * error specifying why the function could not complete the action
 */
export function changeStatus(name: string, newstat: Status, centrePlan: CentrePlan): Result<CentrePlan, string> {
	const find: Student | undefined = centrePlan.studentList.find((s: Student) => s.name === name);
	if (find === undefined) {
		return {
			ok: false,
			error: "the mentioned student is not in the given centerplan student list",
		};
	}
	if (find.status === newstat) {
		return {
			ok: false,
			error: "the current and new status of mentioned student are same",
		};
	} else {
		const ans: Student[] = centrePlan.studentList.map((s: Student) => {
			if (s.name === name) {
				return { name: s.name, subject: s.subject, grade: s.grade, status: newstat };
			} else {
				return s;
			}
		});
		return {
			ok: true,
			value: { tutorNo: centrePlan.tutorNo, studentList: ans },
		};
	}
}
