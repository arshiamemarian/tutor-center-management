import type { Status, Subject } from "./centerPlan";
import { StudentData } from "./client/api";
import type { StudentApi } from "./client/StudentApi";
import { requireElement } from "./dom";
import { studentOptions } from "./view/students";

/**
 * The dashboard manages the tutoring centre page.
 *
 * invariant: after construction, every required page element must exost and mustbe stored in the dashboard.
 */
export class Dashboard {
	countDisplay: HTMLElement;
	countButton: HTMLButtonElement;

	subjectSelect: HTMLSelectElement;
	viewButton: HTMLButtonElement;
	studentList: HTMLElement;

	enrollForm: HTMLFormElement;
	studentName: HTMLInputElement;
	studentGrade: HTMLInputElement;
	studentSubject: HTMLSelectElement;
	studentStatus: HTMLSelectElement;

	searchName: HTMLInputElement;
	searchButton: HTMLButtonElement;
	searchResult: HTMLElement;

	studentActions: HTMLElement;
	message: HTMLElement;

	api: StudentApi;

	selectedStudent: string | undefined = undefined;

	constructor(document: Document, api: StudentApi) {
		this.countDisplay = requireElement<HTMLElement>(document, "#student-count");
		this.countButton = requireElement<HTMLButtonElement>(document, "#count-students");

		this.subjectSelect = requireElement<HTMLSelectElement>(document, "#view-subject");
		this.viewButton = requireElement<HTMLButtonElement>(document, "#view-students");
		this.studentList = requireElement<HTMLElement>(document, "#student-list");

		this.enrollForm = requireElement<HTMLFormElement>(document, "#enroll-form");
		this.studentName = requireElement<HTMLInputElement>(document, "#student-name");
		this.studentGrade = requireElement<HTMLInputElement>(document, "#student-grade");
		this.studentSubject = requireElement<HTMLSelectElement>(document, "#student-subject");
		this.studentStatus = requireElement<HTMLSelectElement>(document, "#student-status");

		this.searchName = requireElement<HTMLInputElement>(document, "#search-name");
		this.searchButton = requireElement<HTMLButtonElement>(document, "#search-student");
		this.searchResult = requireElement<HTMLElement>(document, "#search-result");

		this.studentActions = requireElement<HTMLElement>(document, "#student-actions");
		this.message = requireElement<HTMLElement>(document, "#message");

		this.api = api;
	}

	/**
	 * Fills the Student picker from the service, connects the controls, and
	 * shows the student(s). A service error goes in the message.
	 * @returns {Promise<void>} settles once the picker is filled and the first day is shown
	 */
	async start(): Promise<void> {
		this.countButton.addEventListener("click", async (): Promise<void> => {
			const result = await this.api.count();

			if (result.ok === false) {
				this.message.textContent = result.error;
				return;
			}

			this.countDisplay.textContent = String(result.value);
			this.message.textContent = "";
		});

		this.viewButton.addEventListener("click", async (): Promise<void> => {
			await this.showStudents();
		});

		this.enrollForm.addEventListener("submit", async (event: SubmitEvent): Promise<void> => {
			event.preventDefault();
			await this.enrollStudent();
		});

		this.searchButton.addEventListener("click", async (): Promise<void> => {
			await this.searchStudent();
		});
        await this.refreshCount();
        await this.showStudents();
	}

	async showStudents(): Promise<void> {
		const subject = this.subjectSelect.value as Subject;
		const result = await this.api.students(subject);

		if (result.ok === false) {
			this.message.textContent = result.error;
			return;
		}

		this.studentList.replaceChildren();

		for (const option of studentOptions(result.value)) {
			const item = this.studentList.ownerDocument.createElement("p");
			item.textContent = option.label;
			this.studentList.appendChild(item);
		}

		this.message.textContent = "";
	}

	async enrollStudent(): Promise<void> {
		const student = {
			name: this.studentName.value,
			grade: Number(this.studentGrade.value),
			subject: this.studentSubject.value as Subject,
			status: this.studentStatus.value as Status,
		};

		const result = await this.api.enroll(student);

		if (result.ok === false) {
			this.message.textContent = result.error;
			return;
		}

		this.message.textContent = "Student enrolled successfully.";

		this.enrollForm.reset();
		await this.showStudents();
		await this.refreshCount();
	}

	async searchStudent(): Promise<void> {
		const name = this.searchName.value;

		const result = await this.api.student(name);

		if (result.ok === false) {
			this.message.textContent = result.error;
			this.searchResult.replaceChildren();
			this.studentActions.replaceChildren();
			this.selectedStudent = undefined;
			return;
		}

		const student = result.value;

		this.searchResult.textContent =
			student.name + " — Grade " + student.grade + " — " + student.subject + " — " + student.status;

		this.message.textContent = "";
		this.selectedStudent = student.name;
		this.showStudentActions(student);
	}

	async refreshCount(): Promise<void> {
		const result = await this.api.count();

		if (result.ok === false) {
			this.message.textContent = result.error;
			return;
		}

		this.countDisplay.textContent = String(result.value);
	}

	showStudentActions(student: StudentData): void {
		this.studentActions.replaceChildren();

		const document = this.studentActions.ownerDocument;

		const statusSelect = document.createElement("select");

		for (const status of ["active", "paused", "stopped"] as Status[]) {
			const option = document.createElement("option");
			option.value = status;
			option.textContent = status;
			statusSelect.appendChild(option);
		}

		statusSelect.value = student.status;

		const updateButton = document.createElement("button");
		updateButton.textContent = "Change status";

		updateButton.addEventListener("click", async (): Promise<void> => {
			const result = await this.api.changeStatus(student.name, statusSelect.value as Status);

			if (result.ok === false) {
				this.message.textContent = result.error;
				return;
			}

			this.message.textContent = "Student status updated successfully.";
			await this.searchStudent();
		});

		const removeButton = document.createElement("button");
		removeButton.textContent = "Remove student";

		removeButton.addEventListener("click", async (): Promise<void> => {
			const result = await this.api.remove(student.name);

			if (result.ok === false) {
				this.message.textContent = result.error;
				return;
			}

			this.searchResult.replaceChildren();
			this.studentActions.replaceChildren();
			this.selectedStudent = undefined;
			this.message.textContent = result.value;

			await this.refreshCount();
			await this.showStudents();
		});

		this.studentActions.appendChild(statusSelect);
		this.studentActions.appendChild(updateButton);
		this.studentActions.appendChild(removeButton);
	}
}
