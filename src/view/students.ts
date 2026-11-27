
import type { StudentData } from "../client/api";

/** One entry for the student picker. */
export type StudentOption = {
    /** The student name to identify the student. */
    value: string;
    /** What the user reads. */
    label: string;
};

/**
 * Comparator: alphabetical by student name.
 *
 * @param {StudentData} a a student
 * @param {StudentData} b another student
 * @returns {number} negative if a goes first, positive if b does, 0 for the same name
 */
function byName(a: StudentData, b: StudentData): number {
    return a.name.localeCompare(b.name);
}


/**
 * The student list, sorted alphabetically by name.
 *
 * @param {StudentData[]} students the students, in any order; not modified
 * @returns {StudentOption[]} one display entry per student
 */
export function studentOptions(students: StudentData[]): StudentOption[] {
    const sorted = students.slice();
    sorted.sort(byName);

    const options: StudentOption[] = [];
    for (const student of sorted) {
        const label =
            student.name +
            " — Grade " + student.grade +
            " — " + student.subject +
            " — " + student.status;

        options.push({ value: student.name, label: label });
    }

    return options;
}
