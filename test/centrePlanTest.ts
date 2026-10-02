import vitestConfig from "../vitest.config";
import { expect, describe, test } from "vitest";
import { makeStudent } from "../src/centerPlan";
describe ("makeStudent", ()=>{
    test("should creat a Student since all invariants are met", ()=>
         expect(makeStudent("Ali", 2, "math","active")).toEqual({
            ok:true,
            value:{name: "Ali"
                , grade: 2
                , subject: "math"
                , status: "active"
            },
         }));
        }
    );
