import type { Status, Subject } from "./centerPlan";
import type { StudentData } from "./client/api";
import type { StudentApi } from "./client/StudentApi";
import { requireElement } from "./dom";
import { studentOptions } from "./view/students";

/**
 * The dashboard manages the tutoring centre page.
 *
 * invariant: after construction, every required page element must exist
 * and must be stored in the dashboard.
 */
export class Dashboard {
	private readonly countDisplay: HTMLElement;
	private readonly countButton: HTMLButtonElement;
	private readonly countMessage: HTMLElement;

	private readonly subjectSelect: HTMLSelectElement;
	private readonly viewButton: HTMLButtonElement;
	private readonly studentList: HTMLElement;
	private readonly subjectMessage: HTMLElement;

	private readonly enrollForm: HTMLFormElement;
	private readonly studentName: HTMLInputElement;
	private readonly studentGrade: HTMLInputElement;
	private readonly studentSubject: HTMLSelectElement;
	private readonly studentStatus: HTMLSelectElement;
	private readonly enrollMessage: HTMLElement;

	private readonly searchName: HTMLInputElement;
	private readonly searchButton: HTMLButtonElement;
	private readonly searchResult: HTMLElement;
	private readonly searchMessage: HTMLElement;

	private readonly changeSearchName: HTMLInputElement;
	private readonly findStatusButton: HTMLButtonElement;
	private readonly changeStudentResult: HTMLElement;
	private readonly statusControls: HTMLElement;
	private readonly statusMessage: HTMLElement;

	private readonly removeSearchName: HTMLInputElement;
	private readonly findRemovalButton: HTMLButtonElement;
	private readonly removeStudentResult: HTMLElement;
	private readonly removeControls: HTMLElement;
	private readonly removeMessage: HTMLElement;

	private readonly api: StudentApi;

	constructor(document: Document, api: StudentApi) {
		this.countDisplay = requireElement<HTMLElement>(document, "#student-count");
		this.countButton = requireElement<HTMLButtonElement>(document, "#count-students");
		this.countMessage = requireElement<HTMLElement>(document, "#count-message");

		this.subjectSelect = requireElement<HTMLSelectElement>(document, "#view-subject");
		this.viewButton = requireElement<HTMLButtonElement>(document, "#view-students");
		this.studentList = requireElement<HTMLElement>(document, "#student-list");
		this.subjectMessage = requireElement<HTMLElement>(document, "#subject-message");

		this.enrollForm = requireElement<HTMLFormElement>(document, "#enroll-form");
		this.studentName = requireElement<HTMLInputElement>(document, "#student-name");
		this.studentGrade = requireElement<HTMLInputElement>(document, "#student-grade");
		this.studentSubject = requireElement<HTMLSelectElement>(document, "#student-subject");
		this.studentStatus = requireElement<HTMLSelectElement>(document, "#student-status");
		this.enrollMessage = requireElement<HTMLElement>(document, "#enroll-message");

		this.searchName = requireElement<HTMLInputElement>(document, "#search-name");
		this.searchButton = requireElement<HTMLButtonElement>(document, "#search-student");
		this.searchResult = requireElement<HTMLElement>(document, "#search-result");
		this.searchMessage = requireElement<HTMLElement>(document, "#search-message");

		this.changeSearchName = requireElement<HTMLInputElement>(document, "#change-search-name");
		this.findStatusButton = requireElement<HTMLButtonElement>(document, "#find-for-status");
		this.changeStudentResult = requireElement<HTMLElement>(document, "#change-student-result");
		this.statusControls = requireElement<HTMLElement>(document, "#status-controls");
		this.statusMessage = requireElement<HTMLElement>(document, "#status-message");

		this.removeSearchName = requireElement<HTMLInputElement>(document, "#remove-search-name");
		this.findRemovalButton = requireElement<HTMLButtonElement>(document, "#find-for-removal");
		this.removeStudentResult = requireElement<HTMLElement>(document, "#remove-student-result");
		this.removeControls = requireElement<HTMLElement>(document, "#remove-controls");
		this.removeMessage = requireElement<HTMLElement>(document, "#remove-message");

		this.api = api;
	}

	async start(): Promise<void> {
		this.countButton.addEventListener("click", async (): Promise<void> => {
			await this.refreshCount();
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

		this.findStatusButton.addEventListener("click", async (): Promise<void> => {
			await this.findStudentForStatus();
		});

		this.findRemovalButton.addEventListener("click", async (): Promise<void> => {
			await this.findStudentForRemoval();
		});

		await this.refreshCount();
		await this.showStudents();
	}

	async showStudents(): Promise<void> {
		const subject = this.subjectSelect.value as Subject;
		const result = await this.api.students(subject);

		if (result.ok === false) {
			this.subjectMessage.textContent = result.error;
			return;
		}

		this.studentList.replaceChildren();

		for (const option of studentOptions(result.value)) {
			const item = this.studentList.ownerDocument.createElement("p");
			item.textContent = option.label;
			this.studentList.appendChild(item);
		}

		this.subjectMessage.textContent = "";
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
			this.enrollMessage.textContent = result.error;
			return;
		}

		this.enrollMessage.textContent = "Student enrolled successfully.";

		this.enrollForm.reset();
		await this.showStudents();
		await this.refreshCount();
	}

	async searchStudent(): Promise<void> {
		const name = this.searchName.value;
		const result = await this.api.student(name);

		if (result.ok === false) {
			this.searchMessage.textContent = result.error;
			this.searchResult.replaceChildren();
			return;
		}

		const student = result.value;

		this.searchResult.textContent =
			student.name + " — Grade " + student.grade + " — " + student.subject + " — " + student.status;

		this.searchMessage.textContent = "";
	}

	async findStudentForStatus(): Promise<void> {
		const name = this.changeSearchName.value;
		const result = await this.api.student(name);

		if (result.ok === false) {
			this.statusMessage.textContent = result.error;
			this.changeStudentResult.replaceChildren();
			this.statusControls.replaceChildren();
			return;
		}

		const student = result.value;

		this.changeStudentResult.textContent =
			student.name + " — Grade " + student.grade + " — " + student.subject + " — " + student.status;

		this.statusMessage.textContent = "";
		this.showStatusControls(student);
	}

	async findStudentForRemoval(): Promise<void> {
		const name = this.removeSearchName.value;
		const result = await this.api.student(name);

		if (result.ok === false) {
			this.removeMessage.textContent = result.error;
			this.removeStudentResult.replaceChildren();
			this.removeControls.replaceChildren();
			return;
		}

		const student = result.value;

		this.removeStudentResult.textContent =
			student.name + " — Grade " + student.grade + " — " + student.subject + " — " + student.status;

		this.removeMessage.textContent = "";
		this.showRemovalControls(student);
	}

	async refreshCount(): Promise<void> {
		const result = await this.api.count();

		if (result.ok === false) {
			this.countMessage.textContent = result.error;
			return;
		}

		this.countDisplay.textContent = String(result.value);
		this.countMessage.textContent = "";
	}

	showStatusControls(student: StudentData): void {
		this.statusControls.replaceChildren();

		const document = this.statusControls.ownerDocument;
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
				this.statusMessage.textContent = result.error;
				return;
			}

			await this.findStudentForStatus();
			await this.showStudents();

			this.statusMessage.textContent = "Student status updated successfully.";
		});

		this.statusControls.appendChild(statusSelect);
		this.statusControls.appendChild(updateButton);
	}

	showRemovalControls(student: StudentData): void {
		this.removeControls.replaceChildren();

		const document = this.removeControls.ownerDocument;
		const removeButton = document.createElement("button");
		removeButton.textContent = "Remove student";

		removeButton.addEventListener("click", async (): Promise<void> => {
			const result = await this.api.remove(student.name);

			if (result.ok === false) {
				this.removeMessage.textContent = result.error;
				return;
			}

			this.removeStudentResult.replaceChildren();
			this.removeControls.replaceChildren();
			this.removeMessage.textContent = result.value;

			await this.refreshCount();
			await this.showStudents();
		});

		this.removeControls.appendChild(removeButton);
	}
}
