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
	if (file.value === null ||typeof file.value !== "object" ||Array.isArray(file.value)) 
	{ return err("the centreplan deos not meet centreplan invariants");}

	const data = file.value as Record<string, unknown>;

	if ( typeof data.tutorNo !== "number"||
		 !Number.isInteger(data.tutorNo)||
		 data.tutorNo < 0)
	{return err("The file contains a centrePlan that does not meet the invariants")}

	 if (!Array.isArray(data.studentList)){
		return err("the student list is invalid")
	 }
	const students: Student[] = [];

	for (const st of data.studentList){
	 if (st === null ||typeof st !== "object" ||Array.isArray(st)
    ) { return err("the file contains an invalid student")}
    if (st.subject !== "math" && st.subject !== "reading" && st.subject !== "science"
    ) {return err("the subject does not meet subject invariant");
    }

    if (st.status !== "active" &&st.status !== "paused" &&st.status !== "stopped"
    ) { return err("the status does not meet status invariant");}
	try{
		const student = new Student(st.name,st.grade,st.subject,st.status)

		students.push(student)
	}catch (error){
		return err("the saved student is invalid"+ String(error))
	}}
	try {const CP = new CentrePlan(data.tutorNo, students);
		return ok(CP)
	} catch (error){
		return err( "the saved centreplan is invalid" + String(error))
	}
}

export async function saveCentrePlan(service:AppService):  Promise<Result<void, string>> {
	const data = {tutorNo: service.centrePlan.TutorNo,
		studentList : service.centrePlan.StudentList.map((s:Student)=>({
			name: s.Name,
			grade: s.Grade,
			subject: s.Subject,
			status: s.Status
		}))
	}
	return await writeJsonFile(service.savePath, data)
}

/**
 * Builds the service the server runs with. `start.ts` calls it
 * when the server is started. In Phase 2, load saved state from
 * disk here. Tests build their own AppService to control their state.
 *
 * @returns the service handlers will be given
 */
export async function startService(savePath: string= "data/centre-plan.json"): Promise<AppService> {
	const loaded = await loadCentrePlan(savePath); // in Phase 2, load saved state here
	if (!loaded.ok){
		throw new Error(loaded.error)
	}
	return { name: "210-project",
		centrePlan: loaded.value,
		savePath: savePath
	};
}
