import { describe, expect, test } from "vitest";
import { makeCentrePlan, makeStudent, Student } from "../src/centerPlan";
import vitestConfig from "../vitest.config";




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
        test("makes a CentrePlan with empty StudentList and 5 tutors", () =>
		expect(makeCentrePlan(5, [])).toEqual({
			ok: true,
			value: { tutorNo: 5, studentList: [] },
		}));

});


