import { Student } from "../centerPlan";
import { fail, type HttpRequest, type HttpResponse, type Route, respond } from "./framework/router";
import type { AppService } from "./service";
import { saveCentrePlan } from "./service";
/**
 * The route table mapping routes to handlers. Routes are tried in order
 * and the first match is used. Add a row for each of your endpoints.
 */
export const routes: Route<AppService>[] = [
	{ method: "GET", pattern: "/health", handler: getHealth },
	{ method: "GET", pattern: "/students", handler: viewStudents },
	{ method: "GET", pattern: "/students/count", handler: countStudents },
	{ method: "POST", pattern: "/students", handler: enrollStudent },
	{ method: "GET", pattern: "/students/:name", handler: searchStudent },
    { method: "DELETE" , pattern: "/students/:name" , handler: removeStudent },
	{ method: "PUT", pattern: "/students/:name/status", handler: changeStudentStatus },
];
/**
 * An example handler: GET /health reports the service name. Replace it with
 * your own handlers. A handler checks the request, calls the model in
 * `service`, and returns a response.
 */
export function getHealth(_request: HttpRequest, service: AppService): HttpResponse {
	return respond(200, { ok: true, service: service.name });
}
export function viewStudents(request: HttpRequest, service: AppService): HttpResponse {
	const subject = request.query.subject;
	if (subject !== "math" && subject !== "science" && subject !== "reading") {
		return fail(400, "subject does not meet the subject invariant");
	}
	const result = service.centrePlan.viewBySubject(subject);
	if (!result.ok) {
		return fail(400, result.error);
	}
	return respond(
		200,
		result.value.map((s: Student) => ({
			name: s.Name,
			grade: s.Grade,
			subject: s.Subject,
			status: s.Status,
		})),
	);
}

function studenttoData(student: Student) {
	return {
		name: student.Name,
		grade: student.Grade,
		subject: student.Subject,
		status: student.Status,
	};
}

export async function searchStudent(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	const name = request.params.name;

	const ans = service.centrePlan.findStudent(name);
	if (!ans.ok) {
		return fail(404, ans.error);
	}
	return respond(200, studenttoData(ans.value));
}

export async function changeStudentStatus(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	if (request.body === null || typeof request.body !== "object" || Array.isArray(request.body)) {
		return fail(400, "malformed request");
	}
	const bodyreq = request.body;
	if (
		!("status" in bodyreq) ||
		(bodyreq.status !== "active" && bodyreq.status !== "paused" && bodyreq.status !== "stopped")
	) {
		return fail(400, "invalid student status");
	}
	const name = request.params.name;

	const ans = service.centrePlan.changeStatus(name, bodyreq.status);

	if (!ans.ok) {
		return fail(400, ans.error);
	}
	service.centrePlan = ans.value;
	const save = await saveCentrePlan(service);

	if (!save.ok) {
		return fail(500, save.error);
	}
	const newv = ans.value.findStudent(name);

	if (!newv.ok) {
		return fail(500, newv.error);
	}
	return respond(200, studenttoData(newv.value));
}

export function countStudents(_request: HttpRequest, service:AppService): HttpResponse{
    const result= service.centrePlan.countStudents();

    if(!result.ok){
        return fail(400,result.error)
    }
    return respond(200,{count: result.value})
}


export async function removeStudent(request: HttpRequest, service: AppService): Promise<HttpResponse> {
    const name = request.params.name;

	const ans = service.centrePlan.removeStudent(name);

    if (!ans.ok){
        return fail(404, ans.error)
    }
    service.centrePlan = ans.value;

    const save = await saveCentrePlan(service)

    if (!save.ok){
        return fail(500, save.error)
    }
    return respond (200, {message: "Student removed successfully"})
}

export async function enrollStudent(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	if (request.body === null || typeof request.body !== "object" || Array.isArray(request.body)) {
		return fail(400, "malformed request");
	}

	const bodyreq = request.body;
	if (
		!("name" in bodyreq) ||
		!("grade" in bodyreq) ||
		!("subject" in bodyreq) ||
		!("status" in bodyreq) ||
		typeof bodyreq.name !== "string" ||
		typeof bodyreq.grade !== "number" ||
		(bodyreq.subject !== "math" && bodyreq.subject !== "science" && bodyreq.subject !== "reading") ||
		(bodyreq.status !== "active" && bodyreq.status !== "paused" && bodyreq.status !== "stopped")
	) {
		return fail(400, "invalid student status");
	}
	let student: Student;
	try {
		student = new Student(bodyreq.name, bodyreq.grade, bodyreq.subject, bodyreq.status);
	} catch (error) {
		return fail(400, String(error));
	}
	const ans = service.centrePlan.enrollStudent(student);

	if (!ans.ok) {
		return fail(400, ans.error);
	}
	service.centrePlan = ans.value;
	const save = await saveCentrePlan(service);

	if (!save.ok) {
		return fail(500, save.error);
	}
	return respond(201, studenttoData(student));
}
