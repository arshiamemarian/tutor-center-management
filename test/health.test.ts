import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { CentrePlan, Student } from "../src/centerPlan";
import { dispatch } from "../src/server/framework/router";
import { routes } from "../src/server/routes";
import type { AppService } from "../src/server/service";
import { startService } from "../src/server/service";

// An example endpoint You won't need this until Phase 2,
// so you can comment this out for now if you would like.

describe("GET /health", () => {
	test("reports the service name", async () => {
		const service: AppService = { name: "test", centrePlan: new CentrePlan(0, []), savePath: "test.json" };
		const response = await dispatch(routes, service, "GET", "/health", undefined);
		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal({ ok: true, service: "test" });
	});

	test("an unknown path is a 404 with an error body", async () => {
		const service: AppService = { name: "test", centrePlan: new CentrePlan(0, []), savePath: "test.json" };
		const response = await dispatch(routes, service, "GET", "/nothing", undefined);
		expect(response.status).to.equal(404);
		expect(response.body).to.have.property("error").that.is.a("string");
	});
});

describe("routes", () => {
	test("GET /students succesfuly views students who have same subject", async () => {
		const dir = await mkdtemp(join(tmpdir(), "centre-plan-"));
		const savePath = join(dir, "centre-plan.json");
		await writeFile(
			savePath,
			JSON.stringify({
				tutorNo: 1,
				studentList: [
					{ name: "Ali", grade: 8, subject: "math", status: "active" },
					{ name: "Sara", grade: 9, subject: "reading", status: "paused" },
				],
			}),
		);
		try {
			const service = await startService(savePath);
			const response = await dispatch(routes, service, "GET", "/students?subject=math", undefined);
			expect(response.status).toBe(200);
			expect(response.body).toEqual([{ name: "Ali", grade: 8, subject: "math", status: "active" }]);
		} finally {
			await rm(dir, { recursive: true, force: true });
		}
	});

	test("GET /students gives an error because subject is invalid", async () => {
		const dir = await mkdtemp(join(tmpdir(), "centre-plan-"));
		const savePath = join(dir, "centre-plan.json");
		await writeFile(
			savePath,
			JSON.stringify({
				tutorNo: 1,
				studentList: [
					{ name: "Ali", grade: 8, subject: "math", status: "active" },
					{ name: "Sara", grade: 9, subject: "reading", status: "paused" },
				],
			}),
		);
		try {
			const service = await startService(savePath);
			const response = await dispatch(routes, service, "GET", "/students?subject=wrong", undefined);
			expect(response.status).toBe(400);
		} finally {
			await rm(dir, { recursive: true, force: true });
		}
	});
	test("POST /students succesfuly enrols a student", async () => {
		const dir = await mkdtemp(join(tmpdir(), "centre-plan-"));
		const savePath = join(dir, "centre-plan.json");
		await writeFile(savePath, JSON.stringify({ tutorNo: 1, studentList: [] }));

		try {
			const service = await startService(savePath);
			const response = await dispatch(routes, service, "POST", "/students", {
				name: "Ali",
				grade: 8,
				subject: "math",
				status: "active",
			});
			expect(response.status).toBe(201);
			expect(response.body).toEqual({ name: "Ali", grade: 8, subject: "math", status: "active" });
		} finally {
			await rm(dir, { recursive: true, force: true });
		}
	});
	test("POST /students gives an error because grade does not meet invariant", async () => {
		const dir = await mkdtemp(join(tmpdir(), "centre-plan-"));
		const savePath = join(dir, "centre-plan.json");
		await writeFile(savePath, JSON.stringify({ tutorNo: 1, studentList: [] }));

		try {
			const service = await startService(savePath);
			const response = await dispatch(routes, service, "POST", "/students", {
				name: "Ali",
				grade: 20,
				subject: "math",
				status: "active",
			});
			expect(response.status).toBe(400);
		} finally {
			await rm(dir, { recursive: true, force: true });
		}
	});

	test("GET /students/:name succsefuly finds student Ali", async () => {
		const dir = await mkdtemp(join(tmpdir(), "centre-plan-"));
		const savePath = join(dir, "centre-plan.json");
		await writeFile(
			savePath,
			JSON.stringify({ tutorNo: 1, studentList: [{ name: "Ali", grade: 8, subject: "math", status: "active" }] }),
		);
		try {
			const service = await startService(savePath);
			const response = await dispatch(routes, service, "GET", "/students/Ali", undefined);
			expect(response.status).toBe(200);
			expect(response.body).toEqual({ name: "Ali", grade: 8, subject: "math", status: "active" });
		} finally {
			await rm(dir, { recursive: true, force: true });
		}
	});
	test("GET /students/:name gives an error because student Ali could bot be found", async () => {
		const dir = await mkdtemp(join(tmpdir(), "centre-plan-"));
		const savePath = join(dir, "centre-plan.json");
		await writeFile(savePath, JSON.stringify({ tutorNo: 1, studentList: [] }));

		try {
			const service = await startService(savePath);
			const response = await dispatch(routes, service, "GET", "/students/Ali", undefined);
			expect(response.status).toBe(404);
		} finally {
			await rm(dir, { recursive: true, force: true });
		}
	});
	test("PUT /students/:name/staus succesfuly changes student status", async () => {
		const dir = await mkdtemp(join(tmpdir(), "centre-plan-"));
		const savePath = join(dir, "centre-plan.json");
		await writeFile(
			savePath,
			JSON.stringify({ tutorNo: 1, studentList: [{ name: "Ali", grade: 8, subject: "math", status: "active" }] }),
		);
		try {
			const service = await startService(savePath);
			const response = await dispatch(routes, service, "PUT", "/students/Ali/status", { status: "paused" });
			expect(response.status).toBe(200);
			expect(response.body).toEqual({ name: "Ali", grade: 8, subject: "math", status: "paused" });
		} finally {
			await rm(dir, { recursive: true, force: true });
		}
	});
	test("PUT /students/:name/status gives an error because status is invalid", async () => {
		const dir = await mkdtemp(join(tmpdir(), "centre-plan-"));
		const savePath = join(dir, "centre-plan.json");
		await writeFile(
			savePath,
			JSON.stringify({ tutorNo: 1, studentList: [{ name: "Ali", grade: 8, subject: "math", status: "active" }] }),
		);
		try {
			const service = await startService(savePath);
			const response = await dispatch(routes, service, "PUT", "/students/Ali/status", { status: "sleeping" });
			expect(response.status).toBe(400);
		} finally {
			await rm(dir, { recursive: true, force: true });
		}
	});
	test("POST /students gives error because it already exists", async () => {
		const dir = await mkdtemp(join(tmpdir(), "centre-plan-"));
		const savePath = join(dir, "centre-plan.json");
		await writeFile(
			savePath,
			JSON.stringify({ tutorNo: 1, studentList: [{ name: "Ali", grade: 8, subject: "math", status: "active" }] }),
		);
		try {
			const service = await startService(savePath);
			const response = await dispatch(routes, service, "POST", "/students", {
				name: "Ali",
				grade: 8,
				subject: "math",
				status: "active",
			});
			expect(response.status).toBe(400);
		} finally {
			await rm(dir, { recursive: true, force: true });
		}
	});
	test("GET /students successfully returns an empty list when there are no students that have the subject", async () => {
		const dir = await mkdtemp(join(tmpdir(), "centre-plan-"));
		const savePath = join(dir, "centre-plan.json");
		await writeFile(
			savePath,
			JSON.stringify({ tutorNo: 1, studentList: [{ name: "Ali", grade: 8, subject: "math", status: "active" }] }),
		);
		try {
			const service = await startService(savePath);
			const response = await dispatch(routes, service, "GET", "/students?subject=science", undefined);
			expect(response.status).toBe(200);
			expect(response.body).toEqual([]);
		} finally {
			await rm(dir, { recursive: true, force: true });
		}
	});
	test("POST /students cannot enroll beacuse of missing student info", async () => {
		const dir = await mkdtemp(join(tmpdir(), "centre-plan-"));
		const savePath = join(dir, "centre-plan.json");
		await writeFile(savePath, JSON.stringify({ tutorNo: 1, studentList: [] }));
		try {
			const service = await startService(savePath);
			const response = await dispatch(routes, service, "POST", "/students", { name: "Ali", grade: 8, subject: "math" });
			expect(response.status).toBe(400);
		} finally {
			await rm(dir, { recursive: true, force: true });
		}
	});
	test("DELETE/students/:name removes a student", async () => {
		const dir = await mkdtemp(join(tmpdir(), "centre-plan-"));
		const savePath = join(dir, "centre-plan.json");
		await writeFile(
			savePath,
			JSON.stringify({ tutorNo: 1, studentList: [{ name: "Ali", grade: 8, subject: "math", status: "active" }] }),
		);
		try {
			const service = await startService(savePath);
			const response = await dispatch(routes, service, "DELETE", "/students/Ali", undefined);
			expect(response.status).toBe(200);
			expect(response.body).toEqual({
				message: "Student removed successfully",
			});
			expect(service.centrePlan.StudentList).toEqual([]);
			const restart = await startService(savePath);
			expect(restart.centrePlan.StudentList).toEqual([]);
		} finally {
			await rm(dir, { recursive: true, force: true });
		}
	});
	test("DELETE/students/:name gives an error ebcause it cant remove a student", async () => {
		const dir = await mkdtemp(join(tmpdir(), "centre-plan-"));
		const savePath = join(dir, "centre-plan.json");
		await writeFile(savePath, JSON.stringify({ tutorNo: 1, studentList: [] }));
		try {
			const service = await startService(savePath);
			const response = await dispatch(routes, service, "DELETE", "/students/Ali", undefined);
			expect(response.status).toBe(404);
			expect(response.body).toHaveProperty("error");
			const restart = await startService(savePath);
		} finally {
			await rm(dir, { recursive: true, force: true });
		}
	});
	test("Get /students/count return the number of students enrolled", async () => {
		const dir = await mkdtemp(join(tmpdir(), "centre-plan-"));
		const savePath = join(dir, "centre-plan.json");

		await writeFile(
			savePath,
			JSON.stringify({
				tutorNo: 1,
				studentList: [
					{ name: "Ali", grade: 8, subject: "math", status: "active" },
					{ name: "Ahmad", grade: 9, subject: "math", status: "active" },
				],
			}),
		);
		try {
			const service = await startService(savePath);
			const response = await dispatch(routes, service, "GET", "/students/count", undefined);
			expect(response.status).toBe(200);
			expect(response.body).toEqual({ count: 2 });
			const restart = await startService(savePath);
		} finally {
			await rm(dir, { recursive: true, force: true });
		}
	});
	test("Get /students/count returns an error because there are no enrolled students", async () => {
		const dir = await mkdtemp(join(tmpdir(), "centre-plan-"));
		const savePath = join(dir, "centre-plan.json");

		await writeFile(savePath, JSON.stringify({ tutorNo: 1, studentList: [] }));
		try {
			const service = await startService(savePath);
			const response = await dispatch(routes, service, "GET", "/students/count", undefined);
			expect(response.status).toBe(400);
			expect(response.body).toHaveProperty("error");
		} finally {
			await rm(dir, { recursive: true, force: true });
		}
	});
});
