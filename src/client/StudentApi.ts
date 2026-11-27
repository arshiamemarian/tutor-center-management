import type { Result } from "../result";
import {getStudents, getStudent, enrollStudent, changeStudentStatus, removeStudent, countStudents} from "./api";
import type { FetchLike, StudentData } from "./api";
import type { Status, Subject } from "../centerPlan";

export interface StudentApi {
    students(subject: Subject): Promise<Result<StudentData[], string>>;
    student(name: string): Promise<Result<StudentData, string>>;
    enroll(student: StudentData): Promise<Result<StudentData, string>>;
    changeStatus(name: string, status: Status): Promise<Result<StudentData, string>>;
    remove(name: string): Promise<Result<string, string>>;
    count(): Promise<Result<number, string>>;
}


export class HttpStudentApi implements StudentApi {
    private readonly fetchLike: FetchLike;

    public constructor(fetchLike: FetchLike) {
        this.fetchLike = fetchLike;
    }

    public students(subject: Subject) {
        return getStudents(this.fetchLike, subject);
    }

    public student(name: string) {
        return getStudent(this.fetchLike, name);
    }

    public enroll(student: StudentData) {
        return enrollStudent(this.fetchLike, student);
    }

    public changeStatus(name: string, status: Status) {
        return changeStudentStatus(this.fetchLike, name, status);
    }

    public remove(name: string) {
        return removeStudent(this.fetchLike, name);
    }

    public count() {
        return countStudents(this.fetchLike);
    }
}