import { strict as assert } from "node:assert";
import { stat } from "node:fs";
import { string } from "zod";
import { $constructor } from "zod/v4/core";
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

export class Student {
	private readonly name: string;
	private readonly grade: number;
	private readonly subject: Subject;
	private status: Status;

	public get Name(): string {
		return this.name;
	}
	public get Grade(): number {
		return this.grade;
	}
	public get Subject(): Subject {
		return this.subject;
	}
	public get Status(): Status {
		return this.status;
	}

	public constructor(name: string, grade: number, subject: Subject, status: Status) {
		assert(name.length >= 1, "name of student has to be at least one letter or longer");
		assert(grade <= 12 && grade >= 1 && grade % 1 == 0, "grade has to be whole number between 1 adn 12(inclusive)");

		this.name = name;
		this.grade = grade;
		this.subject = subject;
		this.status = status;
	}
}

/**
 * A CentrePlan that is developed for a edecutional centre day
 * Invariants:
 * TutorNo has to be whole number equalt to or bigger than 0
 * length StudentList <= (TutorNo *3)
 */
export class CentrePlan {
	private readonly tutorNo: number;
	private readonly studentList: Student[];

	public get TutorNo(): number {
		return this.tutorNo;
	}
	public get StudentList(): Student[] {
		return this.studentList.slice();
	}

	public constructor(tutorNo: number, studentList: Student[]) {
		const thTreshold: number = tutorNo * 3;
		assert(tutorNo >= 0 && tutorNo % 1 == 0, "The number of tutors has to be whole number equal to or bigger than 0");
		assert(
			studentList.length <= thTreshold,
			"The number of studednts exceeds the tutors handilng tresh hold(each tutor can handle at amx three students)",
		);

		this.tutorNo = tutorNo;
		this.studentList = studentList;
	}

	public viewBySubject(subject: Subject): Result<Student[], string> {
		if (this.studentList.length === 0) {
			return {
				ok: false,
				error: "The studentList is empty and therfore cannot be filtred for students with same subject",
			};
		} else {
			return {
				ok: true,
				value: this.studentList.filter((s: Student) => {
					return s.Subject === subject;
				}),
			};
		}
	}

	public enrollStudent(student: Student): Result<CentrePlan, string> {
		const exist: Student | undefined = this.studentList.find((s: Student) => s.Name === student.Name);
		const thTreshold: number = this.tutorNo * 3;
		if (exist !== undefined) {
			return {
				ok: false,
				error: "this student is already enrolled in this centreplan",
			};
		}
		if (this.studentList.length + 1 > thTreshold) {
			return {
				ok: false,
				error: "enrolling a new student exceeds the tutor handling treshold, each tutor can handle 3 students at max",
			};
		} else {
			const copy: Student[] = this.studentList.slice();
			copy.push(student);
			return {
				ok: true,
				value: new CentrePlan(this.tutorNo, copy),
			};
		}
	}

	public findStudent(name: string): Result<Student, string> {
		const ans: Student | undefined = this.studentList.find((s: Student) => s.Name === name);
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

	public removeStudent(name: string): Result<CentrePlan, string> {
		const found = this.studentList.find((s) => s.Name === name);

		if (found === undefined) {
			return { ok: false, error: "the mentioned student is not enroled in the centreplan" };
		} else {
			const ans = this.studentList.filter((s) => s.Name !== name);
			return { ok: true, value: new CentrePlan(this.tutorNo, ans) };
		}
	}

	public countStudents(): Result<number, string> {
		if (this.studentList.length === 0) {
			return { ok: false, error: "there are no students enroleld in this centreplan" };
		} else {
			return { ok: true, value: this.studentList.length };
		}
	}

	public changeStatus(name: string, newstat: Status): Result<CentrePlan, string> {
		const find: Student | undefined = this.studentList.find((s: Student) => s.Name === name);
		if (find === undefined) {
			return {
				ok: false,
				error: "the mentioned student is not in the given centerplan student list",
			};
		}
		if (find.Status === newstat) {
			return {
				ok: false,
				error: "the current and new status of mentioned student are same",
			};
		} else {
			const ans: Student[] = this.studentList.map((s: Student) => {
				if (s.Name === name) {
					return new Student(s.Name, s.Grade, s.Subject, newstat);
				} else {
					return s;
				}
			});
			return {
				ok: true,
				value: new CentrePlan(this.tutorNo, ans),
			};
		}
	}
}
