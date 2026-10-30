
import { describe, expect, test } from "vitest";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { dispatch } from "../src/server/framework/router"; 
import { routes } from "../src/server/routes";
import { startService } from "../src/server/service"; 

describe('persitance',()=>{
    test ( "save students and succesfuly loads them after restart", async ()=>{
    const dir = await mkdtemp(join(tmpdir(), "centre-plan-"));
    const savepath = join(dir, "centre-plan.json");
    await writeFile(savepath,JSON.stringify({tutorNo: 1, studentList: []
    })
);

    try { 
        const service= await startService(savepath);
        const enrolled = await dispatch(routes, service,"POST", "/students",
                {name: "Ali", grade: 8,subject: "math",status: "active"});
        expect(enrolled.status).toBe(201);
        const restart = await startService(savepath);
        const found = await dispatch( routes,restart,"GET","/students/Ali", undefined);
        expect(found.status).toBe(200);
        expect(found.body).toEqual({name: "Ali",grade: 8,subject: "math",status: "active" });
     } finally {await rm(dir, { recursive: true, force: true });
        }
    }
    )
    test ("loads an empty centreplan if the file cannot be found", async () => {
        const dir = await mkdtemp(join(tmpdir(), "centre-plan-"));
      const savepath = join(dir, "missing.json")
        try { 
            const service= await startService(savepath);
           expect(service.centrePlan.TutorNo).toBe(0);
            expect(service.centrePlan.StudentList).toEqual([]);
        } finally {await rm(dir, { recursive: true, force: true });}})
    test ("return an error when the json file invalid", async ()=> {
        const dir = await mkdtemp(join(tmpdir(), "centre-plan-"));
        const savepath = join(dir, "invalid.json");
        try {await writeFile(savepath, "this is not valid JSON");
        const result = await startService(savepath).catch((error) => error);
        expect(result).toBeInstanceOf(Error);}
        finally {await rm(dir, { recursive: true, force: true })};
    })

})