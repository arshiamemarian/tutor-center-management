import {err, ok, type Result} from "../result"
import { type Status, type Subject } from "../centerPlan"

/** The shape of `fetch`: the browser's own function has this type. */
export type FetchLike = (url: string, init?: RequestInit) => Promise<Response>;


/** information of a student  */
export type StudentData={
    name: string;
    grade:number;
    subject:Subject;
    status:Status
}

/**
 * The fields of a JSON object.
 *
 * @param {unknown} value a parsed JSON value
 * @returns {Record<string, unknown> | undefined} a shallow copy of its fields, or undefined if value
 *   is null, an array, or not an object
 */
function fieldsOf(value: unknown): Record<string, unknown> | undefined {
	if (typeof value !== "object" || value === null || Array.isArray(value)) {
		return undefined;
	}
	return Object.fromEntries(Object.entries(value));
}

/**
 * One field that must be a string.
 *
 * @param {Record<string, unknown>} fields an object's fields
 * @param {string} name the field to read
 * @returns {Result<string, string>} the string, or "expected a string for <name>"
 */
function stringField(fields: Record<string, unknown>, name: string): Result<string, string> {
	const value = fields[name];
	if (typeof value !== "string") {
		return { ok: false, error: "expected a string for " + name };
	}
	return { ok: true, value: value };
}

/**
 * One field that must be a finite number.
 *
 * @param {Record<string, unknown>} fields an object's fields
 * @param {string} name the field to read
 * @returns {Result<number, string>} the number, or "expected a number for <name>"
 */
function numberField(fields: Record<string, unknown>, name: string): Result<number, string> {
	const value = fields[name];
	if (typeof value !== "number" || Number.isFinite(value) === false) {
		return { ok: false, error: "expected a number for " + name };
	}
	return { ok: true, value: value };
}


/**
 * Checks that a value is a StudentData.
 *
 * @param {unknown} value one entry of the GET /stations body
 * @returns {Result<StudentData, string>} the summary, or "expected a station object" or the
 *   first bad field's error
 */
function toStudentData(value: unknown): Result<StudentData, string> {
	const fields = fieldsOf(value);
	if (fields === undefined) {
		return { ok: false, error: "expected a student object" };
	}
	const name = stringField(fields, "name");
	const grade = numberField(fields, "grade");
	const subject = fields["subject"];
	const status = fields["status"];
	
	if (name.ok === false) {
		return name;
	}
	if (grade.ok === false) {
		return grade;
	}
	if (subject !== "math" && subject !== "reading" && subject !== "science") {
		return { ok: false, error: "expected a valid subject one of math or reading or science" };
	}
	if (status !== "stopped" && status !== "active" && status !== "paused") {
        return err("expected a valid status");
    }
	return { ok: true, value: { name:name.value, grade:grade.value,subject:subject,status:status } };
}

/**
 * Checks every element of a JSON array with `toItem`, stopping at the first bad one.
 *
 * @param {unknown} value a parsed JSON value
 * @param {(item: unknown) => Result<T, string>} toItem the check for one element
 * @returns {Result<T[], string>} the checked elements, in order, or "expected a list" or the first
 *   bad element's error
 */
function toList<T>(value: unknown, toItem: (item: unknown) => Result<T, string>): Result<T[], string> {
	if (Array.isArray(value) === false) {
		return { ok: false, error: "expected a list" };
	}
	const items: T[] = [];
	for (const element of value as unknown[]) {
		const item = toItem(element);
		if (item.ok === false) {
			return item;
		}
		items.push(item.value);
	}
	return { ok: true, value: items };
}

/**
 * A response's body, parsed as JSON.
 *
 * @param {Response} response the response
 * @returns {Promise<unknown>} the parsed body, or undefined if it is not JSON; never rejects
 */
async function bodyOf(response: Response): Promise<unknown> {
	try {
		return await response.json();
	} catch {
		return undefined;
	}
}

/**
 * The error message a failure response carries.
 *
 * @param {number} status the response's status code
 * @param {unknown} body the parsed body
 * @returns {string} the body's `error` string, or "the student service answered with status <status>"
 */
function failureMessage(status: number, body: unknown): string {
	const fields = fieldsOf(body);
	if (fields !== undefined && typeof fields.error === "string") {
		return fields.error;
	}
	return "the service responded: " + status;
}

/**
 * GETs a relative URL. A network failure, such as the service not running, is an error, not an
 * exception.
 *
 * @param {FetchLike} fetchLike the function to send the request with
 * @param {string} url a relative URL, such as "stations/tofino"
 * @param {RequestInit} [init] optional request settings
 * @returns {Promise<Result<unknown, string>>} the parsed body; or the server's error message for a
 *   failure status, or "could not reach the tide service: <reason>"; never rejects
 */
async function getJson(fetchLike: FetchLike, url: string,init?: RequestInit): Promise<Result<unknown, string>> {
	try {
		const response = await fetchLike(url,init);
		const body = await bodyOf(response);
		if (response.ok === false) {
			return { ok: false, error: failureMessage(response.status, body) };
		}
		return { ok: true, value: body };
	} catch (error) {
		return { ok: false, error: "could not reach the tide service: " + String(error) };
	}
}

/**
 * GET /students: students that share a specific subject
 *
 * @param {FetchLike} fetchLike the function to send the request with
 * @param {Subject} subject the subject to check students have
 * @returns {Promise<Result<StudentData[], string>>} the student; otherwise getJson's error, or a
 *   shape error if the body is malformed
 */
export async function getStudents(fetchLike: FetchLike, subejct:Subject): Promise<Result<StudentData[], string>> {
	const body = await getJson(fetchLike, "students?subject=" + encodeURIComponent(subejct));
	if (body.ok === false) {
		return body;
	}
	return toList(body.value, toStudentData);
}

/**
 * GET /students: gets  a student by their name.
 *
 * @param {FetchLike} fetchLike the function to send the request with
 * @param {string} name the student's name
 * @returns {Promise<Result<StudentData[], string>>} the student; otherwise getJson's error, or a
 *   shape error if the body is malformed
 *  */
export async function getStudent(fetchLike: FetchLike, name: string): Promise<Result<StudentData, string>> {
    const body = await getJson(fetchLike,"students/" + encodeURIComponent(name));
    if (body.ok === false) {
        return body;
    }  return toStudentData(body.value);
}
/**
 * POST/Student  posts a new student to the service.
 *
 * @param {FetchLike} fetchLike the function to send the request with
 * @param {StudentData} student the student to enroll
 * @returns {Promise<Result<StudentData[], string>>} the student; otherwise getJson's error, or a
 *  shape error if the body is malformed
 * */
export async function enrollStudent(
    fetchLike: FetchLike,
    student: StudentData
): Promise<Result<StudentData, string>> {
    const body = await getJson(fetchLike, "students", {method: "POST", headers: {"Content-Type": "application/json", }, body: JSON.stringify(student)});
    if (body.ok === false) {
        return body;
    }  return toStudentData(body.value);
}

/**
 * PUT a student's new status.
 *
 * @param {FetchLike} fetchLike the function to send the request with
 * @param {string} name the student's name
 * @param {Status} status the new status
 * @returns {Promise<Result<StudentData[], string>>} the student; otherwise getJson's error, or a
 *  shape error if the body is malformed
 */
export async function changeStudentStatus(fetchLike: FetchLike, name: string, status: Status): Promise<Result<StudentData, string>> {
    const body = await getJson( fetchLike,"students/" + encodeURIComponent(name) + "/status",
        {method: "PUT", headers: {"Content-Type": "application/json",}, body: JSON.stringify({ status: status })});
    if (body.ok === false) {return body;
    }return toStudentData(body.value);
}

/**
 * DELETE a student by name.
 *
 * @param {FetchLike} fetchLike the function to send the request with
 * @param {string} name the student's name
 * @returns {Promise<Result<StudentData[], string>>} the student; otherwise getJson's error, or a
 *  shape error if the body is malformed
 *  */
export async function removeStudent(fetchLike: FetchLike,name: string): Promise<Result<string, string>> {
    const body = await getJson(fetchLike,"students/" + encodeURIComponent(name),{ method: "DELETE" });
    if (body.ok === false) {
        return body;
    }
    const fields = fieldsOf(body.value);
    if (fields === undefined) {
        return err("expected a removal response object");
    }return stringField(fields, "message");
}

/**
 * GET the total number of students.
 *
 * @param {FetchLike} fetchLike the function to send the request with
 * @returns {Promise<Result<StudentData[], string>>} the student; otherwise getJson's error, or a
 *  shape error if the body is malformed
 */
export async function countStudents(fetchLike: FetchLike): Promise<Result<number, string>> {
    const body = await getJson(fetchLike, "students/count");
    if (body.ok === false) {
		return body;
    }
    const fields = fieldsOf(body.value);
    if (fields === undefined) {
        return err("expected a count response object");
    }return numberField(fields, "count");
}