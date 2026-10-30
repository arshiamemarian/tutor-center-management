import { Student } from "../centerPlan";
import { type HttpRequest, type HttpResponse, type Route, respond,fail } from "./framework/router";
import type { AppService } from "./service";
import { saveCentrePlan } from "./service";
/**
 * The route table mapping routes to handlers. Routes are tried in order
 * and the first match is used. Add a row for each of your endpoints.
 */
export const routes: Route<AppService>[] = [{ method: "GET", pattern: "/health", handler: getHealth }];

/**
 * An example handler: GET /health reports the service name. Replace it with
 * your own handlers. A handler checks the request, calls the model in
 * `service`, and returns a response.
 */
export function getHealth(_request: HttpRequest, service: AppService): HttpResponse {
	return respond(200, { ok: true, service: service.name });
}
export function viewStudents(request: HttpRequest, service: AppService): HttpResponse {
	const subject = request.query.subject
	if (
		subject !== "math"&&subject !== "science"&&subject !== "reading"
	)
	{return fail(400,"subject does not meet the subject invariant")}
	const result = service.centrePlan.viewBySubject(subject);
	if (!result.ok){return fail(400,result.error)}
	return respond(200, result.value.map((s: Student)=>({
		name: s.Name,
		grade:s.Grade,
		subject: s.Subject,
		status: s.Status
	
	})))
}

export async function enrollStudent(request: HttpRequest, service: AppService): HttpResponse {

	if ( request.body === null || Array.isArray(request.body) ||request.body === undefined
	){ return fail(400,"request is malformed")}
	const bodyreq = req.body
}