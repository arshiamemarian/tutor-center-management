import type { StudentApi } from "./client/StudentApi";
import { requireElement } from "./dom";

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
}