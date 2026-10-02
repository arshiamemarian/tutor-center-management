import { describe, expect, test } from "vitest";
import { makeCentrePlan, makeStudent, Student } from "../src/centerPlan";
import vitestConfig from "../vitest.config";

const CX: Student = { name: "CX", grade: 11, subject: "reading", status: "paused" };
const Ali: Student = { name: "Ali", grade: 1, subject: "math", status: "active" };
const Kai: Student = { name: "Kai", grade: 11, subject: "reading", status: "active" };
const Jay: Student = { name: "Jay", grade: 4, subject: "science", status: "stopped" };
const Charlie: Student = { name: "Charlie", grade: 3, subject: "science", status: "active" };

const StList5: Student[] = [CX, Ali, Kai, Jay, Charlie];

describe("makeStudent", () => {
	test("should creat a Student since all invariants are met", () =>
		expect(makeStudent("Ali", 2, "math", "active")).toEqual({
			ok: true,
			value: { name: "Ali", grade: 2, subject: "math", status: "active" },
		}));
	test("should creat a Student since all invariants are met(edge case for name", () =>
		expect(makeStudent("O", 2, "math", "active")).toEqual({
			ok: true,
			value: { name: "O", grade: 2, subject: "math", status: "active" },
		}));
	test("error: grade is not a whole number", () =>
		expect(makeStudent("Ali", 1.3, "math", "active")).toEqual({
			ok: false,
			error: "grade has to be whole number between 1 adn 12(inclusive)",
		}));
	test("error: grade is not in range,lower", () =>
		expect(makeStudent("Ali", 0, "math", "active")).toEqual({
			ok: false,
			error: "grade has to be whole number between 1 adn 12(inclusive)",
		}));
	test("error: grade is not in range, higher", () =>
		expect(makeStudent("Ali", 13, "math", "active")).toEqual({
			ok: false,
			error: "grade has to be whole number between 1 adn 12(inclusive)",
		}));
	test("name is not a valid string", () =>
		expect(makeStudent("", 13, "math", "active")).toEqual({
			ok: false,
			error: "name of student has to be at least one letter or longer",
		}));
});

describe("makeCentrePlan", () => {
	test("makes a empty CentrePlan with empty StudentList and 0 tutors", () =>
		expect(makeCentrePlan(0, [])).toEqual({
			ok: true,
			value: { tutorNo: 0, studentList: [] },
		}));
	test("makes a CentrePlan with empty StudentList and 5 tutors", () =>
		expect(makeCentrePlan(5, [])).toEqual({
			ok: true,
			value: { tutorNo: 5, studentList: [] },
		}));
	test("makes a CentrePlan with a 5 student StudentList and 5 tutors", () =>
		expect(makeCentrePlan(5, StList5)).toEqual({
			ok: true,
			value: { tutorNo: 5, studentList: StList5 },
		}));
	test("makes a CentrePlan with a 3 student StudentList and a tutor(edge case)", () =>
		expect(makeCentrePlan(1, [Jay, Kai, Ali])).toEqual({
			ok: true,
			value: { tutorNo: 1, studentList: [Jay, Kai, Ali] },
		}));
	test("gives an error because number of student is higher than tutor handle managemnt", () =>
		expect(makeCentrePlan(1, [Jay, Kai, Ali, CX])).toEqual({
			ok: false,
			error:
				"The number of studednts exceeds the tutors handilng tresh hold(each tutor can handle at amx three students)",
		}));
	test("gives an error because tutor number is negative", () =>
		expect(makeCentrePlan(-1, [Jay, Kai, Ali, CX])).toEqual({
			ok: false,
			error: "The number of tutors has to be whole number equal to or bigger than 0",
		}));
	test("gives an error because tutor number is not a whole number", () =>
		expect(makeCentrePlan(3.2, [Jay, Kai, Ali, CX])).toEqual({
			ok: false,
			error: "The number of tutors has to be whole number equal to or bigger than 0",
		}));
});
