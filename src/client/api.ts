import {err, ok, type Result} from "../result"
import { Status, Subject } from "../centerPlan"



export type StudentData={
    name: string;
    grade:number;
    subject:Subject;
    status:Status
}


function isStudentData(value: unknown): value is StudentData {
	return (
		typeof value === "object" && value !== null && "name" in value &&
		typeof value.name === "string" && "grade" in value && typeof value.grade === "number" &&
		"subject" in value && (value.subject === "math" || value.subject === "reading" || value.subject === "science") &&
		"status" in value && (value.status === "stopped" || value.status === "active" || value.status === "paused")
	);
}


export async function getStudent(name: string): Promise<Result<StudentData,string>>{
    const response = await fetch(`students/${encodeURIComponent(name)}`);

    if (!response.ok){
        const body = await response.json();
        if (typeof body === "object" && body !== null && 
            "error" in body && typeof body.error ==="string"
        ){
            return err(body.error)
        }return err("could nont find mentioned student")
    }
    const body = await response.json()

    if(typeof body !== "object" ||body === null || !("name" in body) ||
		typeof body.name !== "string" || !("grade" in body) || typeof body.grade !== "number" ||
		!("subject" in body) ||	(body.subject !== "math" && body.subject !== "reading" &&
        body.subject !== "science") ||!("status" in body) ||
		(body.status !== "stopped" && body.status !== "active" && body.status !== "paused")
	){
        return err("server had student data that could not be validated")
    }
    return ok({
        name:body.name,grade:body.grade,subject:body.subject,status:body.status 
     })
}





export async function getStudents(subject: Subject): Promise<Result<StudentData[], string>> {
	const response = await fetch(`students?subject=${subject}`);

	if (!response.ok) {
		const body: unknown = await response.json();
		if (
			typeof body === "object" &&	body !== null && "error" in body && typeof body.error === "string"
		) {
			return err(body.error);
		}
		return err("the mentioned student could not be foudn");
	}

	const body: unknown = await response.json();

	if (!Array.isArray(body)) {
		return err("server had student data that could not be validated");
	}

	const students: StudentData[] = [];

	for (const student of body) {
		if (
			typeof student !== "object" ||student === null ||!("name" in student) ||
			typeof student.name !== "string" || !("grade" in student) || typeof student.grade !== "number" ||
			!("subject" in student) ||(student.subject !== "math" && student.subject !== "reading" 
            && student.subject !== "science") ||!("status" in student) ||
			(student.status !== "stopped" && student.status !== "active" && student.status !== "paused")
		) {
			return err("server had student data that could not be validated");
		}

		students.push({
			name: student.name,
			grade: student.grade,
			subject: student.subject,
			status: student.status,
		});
	}

	return ok(students);
}