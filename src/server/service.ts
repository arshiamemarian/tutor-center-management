import { array } from "zod";
import { CentrePlan, Student,type Subject, type Status } from "../centerPlan";
import{err,ok ,type Result}from "../result";
import { readJsonFile, writeJsonFile } from "./persistence";
/**
 * The state your handlers work on. Every handler receives this state.
 *
 * Currently, just a name. In Phase 2, you can make it contain any model
 * elements you need to share across your system.
 */
export type AppService = {
	name: string;
	centrePlan: CentrePlan;
	savePath: string
};
/**
 * loads a CentrePlan from Json file
 */

export async function loadCentrePlan(path:string): Promise<Result<CentrePlan,string>> {
	const file = await readJsonFile(path);

	if (!file.ok){
		return err(file.error);
	}

	if (file.value === undefined){
		return ok(new CentrePlan(0,[]));
	}
	const data = file.value as Record<string, unknown>

	if ( typeof data.tutorNo !== "number"||
		 !Number.isInteger(data.tutorNo)||
		 data.tutorNo < 0)
	{return err("The file contains a centrePlan that does not meet the invariants")}

	 if (!Array.isArray(data.studentList)){
		return err("the student list is invalid")
	 }
	const students: Student[] = [];

	for (const st of data.studentList){
		if( st === null||Array.isArray(st)
		){return err("the file contains an invalid student")}

	try{
		const student = new Student(st.name,st.grade,st.subject,st.status)

		students.push(student)
	}catch (error){
		return err("the saved student is invalid"+ String(error))
	}	}
	try {const CP = new CentrePlan(data.tutorNo, students);
		return ok(CP)
	} catch (error){
		return err( "the saved centreplan is invalid" + String(error))
	}
}

/**
 * Builds the service the server runs with. `start.ts` calls it
 * when the server is started. In Phase 2, load saved state from
 * disk here. Tests build their own AppService to control their state.
 *
 * @returns the service handlers will be given
 */
export async function startService(): Promise<AppService> {
	await Promise.resolve(); // in Phase 2, load saved state here
	return { name: "210-project" };
}
