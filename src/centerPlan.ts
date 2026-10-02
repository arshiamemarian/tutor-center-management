import { Result } from "./result";

/**
 * the status of a student, either enrolled, stopped all tutoring with the centre, 
 * or paused for a timespan and will resume in future
 */
export type Status = "enrolled" | "active" | "paused"

/**
 * the subject a  student is studying has to be one of math, science or reading
 */
export type Subject = "math" | "reading" | "science"

/**
 * a student record, information sheet, containing their name, subject, grade, status
 * Invariants:
 * name has to be a string with length >=1
 * grade has to be a whole number from 1 to 12 (inclusive)
 * 
 */

export type Student ={
	name: string;
	subject: Subject
	grade: number
	status: Status
}

/**
 * A CentrePlan that is developed for a edecutional centre day
 * Invariants: 
 * TutorNo has to be whole number equalt to or bigger than 0
 * length StudentList <= (TutorNo *3)
 */
export type CentrePlan = {
	TutorNo: number
	StudentList : Student[]
}



export function MakeStudent ()
