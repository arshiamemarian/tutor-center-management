import { describe, expect, test } from "vitest";
import { validate } from "zod";
import { CentrePlan, Student } from "../src/centerPlan";
import vitestConfig from "../vitest.config";

const CX: Student = new Student("CX", 11, "reading", "paused");
const CXu: Student = new Student("CX", 11, "reading", "active");
const Ali: Student = new Student("Ali", 1, "math", "active");
const Aliu: Student = new Student("Ali", 1, "math", "stopped");
const Kai: Student = new Student("Kai", 11, "reading", "active");
const Jay: Student = new Student("Jay", 4, "science", "stopped");
const Charlie: Student = new Student("Charlie", 3, "science", "active");

const StList5: Student[] = [CX, Ali, Kai, Jay, Charlie];

const CP1: CentrePlan = new CentrePlan(3, []);
const CP2: CentrePlan = new CentrePlan(3, [CX, Kai, Jay]);
const CP3: CentrePlan = new CentrePlan(2, [CX, Ali, Jay, Kai, Charlie]);
const CP4: CentrePlan = new CentrePlan(1, [CX, Jay, Kai]);
const CP5: CentrePlan = new CentrePlan(0, []);
const CP6: CentrePlan = new CentrePlan(1, [CX]);

describe("Calss Student", () => {
	test("should creat a Student since all invariants are met", () => {
		const st = new Student("Ali", 2, "math", "active");
		expect(st.Name).to.equal("Ali");
		expect(st.Grade).to.equal(2);
		expect(st.Subject).to.equal("math");
		expect(st.Status).to.equal("active");
	});
	test("should creat a Student since all invariants are met(edge case for name", () => {
		const st = new Student("O", 2, "math", "active");
		expect(st.Name).to.equal("O");
		expect(st.Grade).to.equal(2);
		expect(st.Subject).to.equal("math");
		expect(st.Status).to.equal("active");
	});
	test("error: grade is not a whole number", () => {
		expect(() => new Student("Ali", 1.3, "math", "active")).to.throw(
			"grade has to be whole number between 1 adn 12(inclusive)",
		);
	});
	test("error: grade is not in range,lower", () => {
		expect(() => new Student("Ali", 1.3, "math", "active")).to.throw(
			"grade has to be whole number between 1 adn 12(inclusive)",
		);
	});
	test("error: grade is not in range, higher", () => {
		expect(() => new Student("Ali", 13, "math", "active")).to.throw(
			"grade has to be whole number between 1 adn 12(inclusive)",
		);
	});
	test("name is not a valid string", () => {
		expect(() => new Student("", 13, "math", "active")).to.throw(
			"name of student has to be at least one letter or longer",
		);
	});
});

describe("Class CentrePlan", () => {
	test("makes a empty CentrePlan with empty StudentList and 0 tutors", () => {
		const cp = new CentrePlan(0, []);

		expect(cp.TutorNo).to.equal(0);
		expect(cp.StudentList).to.deep.equal([]);
	});
	test("makes a CentrePlan with empty StudentList and 5 tutors", () => {
		const cp = new CentrePlan(5, []);

		expect(cp.TutorNo).to.equal(5);
		expect(cp.StudentList).to.deep.equal([]);
	});
	test("makes a CentrePlan with a 5 student StudentList and 5 tutors", () => {
		const cp = new CentrePlan(5, StList5);

		expect(cp.TutorNo).to.equal(5);
		expect(cp.StudentList).to.deep.equal(StList5);
	});
	test("makes a CentrePlan with a 3 student StudentList and a tutor(edge case)", () => {
		const cp = new CentrePlan(1, [Jay, Kai, Ali]);

		expect(cp.TutorNo).to.equal(1);
		expect(cp.StudentList).to.deep.equal([Jay, Kai, Ali]);
	});
	test("gives an error because number of student is higher than tutor handle managemnt", () => {
		expect(() => new CentrePlan(1, [Jay, Kai, Ali, CX])).to.throw(
			"The number of studednts exceeds the tutors handilng tresh hold(each tutor can handle at amx three students)",
		);
	});
	test("gives an error because tutor number is negative", () => {
		expect(() => new CentrePlan(-1, [Jay, Kai, Ali, CX])).to.throw(
			"The number of tutors has to be whole number equal to or bigger than 0",
		);
	});
	test("gives an error because tutor number is not a whole number", () => {
		expect(() => new CentrePlan(3.2, [Jay, Kai, Ali, CX])).to.throw(
			"The number of tutors has to be whole number equal to or bigger than 0",
		);
	});
});

describe("viewBySubject", () => {
	test("gives an error beacuse studentlist is empty", () =>
		expect(CP1.viewBySubject("math")).to.deep.equal({
			ok: false,
			error: "The studentList is empty and therfore cannot be filtred for students with same subject",
		}));
	test("return an empty list since there arent any students who share a subject", () =>
		expect(CP2.viewBySubject("math")).to.deep.equal({
			ok: true,
			value: [],
		}));
	test("return an a list of students who share a subject", () =>
		expect(CP3.viewBySubject("math")).to.deep.equal({
			ok: true,
			value: [Ali],
		}));
	test("return an a list of students who share a subject2", () =>
		expect(CP3.viewBySubject("reading")).to.deep.equal({
			ok: true,
			value: [CX, Kai],
		}));
});
describe("enrollStudent", () => {
	test("gives an error because student is already enrolled", () =>
		expect(CP3.enrollStudent(Ali)).to.deep.equal({
			ok: false,
			error: "this student is already enrolled in this centreplan",
		}));
	test("gives an error because number of students exceeds tutor handling treshold", () =>
		expect(CP4.enrollStudent(Ali)).to.deep.equal({
			ok: false,
			error: "enrolling a new student exceeds the tutor handling treshold, each tutor can handle 3 students at max",
		}));
	test("gives an error because number of students exceeds tutor handling 2", () =>
		expect(CP5.enrollStudent(Jay)).to.deep.equal({
			ok: false,
			error: "enrolling a new student exceeds the tutor handling treshold, each tutor can handle 3 students at max",
		}));
	test("adds a student to an empty section", () =>
		expect(CP1.enrollStudent(Jay)).to.deep.equal({
			ok: true,
			value: { tutorNo: 3, studentList: [Jay] },
		}));
	test("adds a student to and checks other ones remain the same", () =>
		expect(CP2.enrollStudent(Ali)).to.deep.equal({
			ok: true,
			value: { tutorNo: 3, studentList: [CX, Kai, Jay, Ali] },
		}));
});

describe("findStudent", () => {
	test("gives an error because cannot find it", () =>
		expect(CP3.findStudent("K")).to.deep.equal({
			ok: false,
			error: "such a student is not enrolled in the input centreplan",
		}));
	test("gives an error because cannot find it(empty list)", () =>
		expect(CP1.findStudent("Ali")).to.deep.equal({
			ok: false,
			error: "such a student is not enrolled in the input centreplan",
		}));
	test("finds the student", () =>
		expect(CP3.findStudent("Ali")).to.deep.equal({
			ok: true,
			value: Ali,
		}));
	test("finds the student2", () =>
		expect(CP2.findStudent("CX")).to.deep.equal({
			ok: true,
			value: CX,
		}));
});

describe("removeStudent", () => {
	test("gives an error because cannot find the student", () =>
		expect(CP3.removeStudent("DNE")).to.deep.equal({
			ok: false,
			error: "the mentioned student is not enroled in the centreplan",
		}));
	test("gives an error because cannot find the student(empty studentlist)", () =>
		expect(CP1.removeStudent("Kai")).to.deep.equal({
			ok: false,
			error: "the mentioned student is not enroled in the centreplan",
		}));
	test("removes the student from a centreplan", () =>
		expect(CP3.removeStudent("Ali")).to.deep.equal({
			ok: true,
			value: new CentrePlan(2, [CX, Jay, Kai, Charlie]),
		}));
	test("removes the student from a centreplan", () =>
		expect(CP2.removeStudent("CX")).to.deep.equal({
			ok: true,
			value: new CentrePlan(3, [Kai, Jay]),
		}));
});

describe("countStudents", () => {
	test("counts the number of students in a CentrePlan", () =>
		expect(CP3.countStudents()).to.deep.equal({
			ok: true,
			value: 5,
		}));
	test("gives an error because student list is empty", () =>
		expect(CP1.countStudents()).to.deep.equal({
			ok: false,
			error: "there are no students enroleld in this centreplan",
		}));
	test("returns the number of students (1 studnet) ", () =>
		expect(CP6.countStudents()).to.deep.equal({
			ok: true,
			value: 1,
		}));
	test("centreplan is unmodified", () => {
		const befor = CP3.StudentList;
		CP3.countStudents();

		expect(CP3.StudentList).to.deep.equal(befor);
	});
});

describe("changeStatus", () => {
	test("gives an error because cannot find it", () =>
		expect(CP3.changeStatus("K", "active")).to.deep.equal({
			ok: false,
			error: "the mentioned student is not in the given centerplan student list",
		}));
	test("gives an error because cannot find it, empty centreplan studentlist", () =>
		expect(CP1.changeStatus("K", "active")).to.deep.equal({
			ok: false,
			error: "the mentioned student is not in the given centerplan student list",
		}));
	test("gives an error status is simmilar", () =>
		expect(CP3.changeStatus("Ali", "active")).to.deep.equal({
			ok: false,
			error: "the current and new status of mentioned student are same",
		}));
	test("changes the status of stuedntt CX in Cp2", () =>
		expect(CP2.changeStatus("CX", "active")).to.deep.equal({
			ok: true,
			value: { tutorNo: 3, studentList: [CXu, Kai, Jay] },
		}));
	test("changes status  of student Ali in Cp3", () =>
		expect(CP3.changeStatus("Ali", "stopped")).to.deep.equal({
			ok: true,
			value: { tutorNo: 2, studentList: [CX, Aliu, Jay, Kai, Charlie] },
		}));
});
