import type { DbClient } from "../lib/db.js";
import { pool } from "../lib/db.js";

export type Scope = string[] | null; // null = all (ADMIN), [] = none

export async function getStudentStats(scope: Scope, client: DbClient = pool): Promise<{ active: number; male: number; female: number }> {
  const values: unknown[] = [];
  let where = "WHERE s.status = 'ACTIVE'";
  if (scope) {
    values.push(scope);
    where += ` AND s.class_id = ANY($1::uuid[])`;
  }
  const result = await client.query<{ active: string; male: string; female: string }>(
    `
    SELECT
      COUNT(*)::text AS active,
      COUNT(*) FILTER (WHERE s.gender = 'MALE')::text AS male,
      COUNT(*) FILTER (WHERE s.gender = 'FEMALE')::text AS female
    FROM students s
    ${where}
    `,
    values,
  );
  const row = result.rows[0];
  return {
    active: Number(row?.active ?? "0"),
    male: Number(row?.male ?? "0"),
    female: Number(row?.female ?? "0"),
  };
}

export async function getTeacherStats(scope: Scope, client: DbClient = pool): Promise<{ total: number; male: number; female: number }> {
  const values: unknown[] = [];
  let where = "WHERE t.exit_year IS NULL";
  if (scope) {
    values.push(scope);
    where += ` AND (
      EXISTS (SELECT 1 FROM classes c WHERE c.homeroom_teacher_id = t.id AND c.id = ANY($1::uuid[]))
      OR EXISTS (SELECT 1 FROM teacher_classes tc WHERE tc.teacher_id = t.id AND tc.class_id = ANY($1::uuid[]))
    )`;
  }
  const result = await client.query<{ total: string; male: string; female: string }>(
    `
    SELECT
      COUNT(*)::text AS total,
      COUNT(*) FILTER (WHERE t.gender = 'MALE')::text AS male,
      COUNT(*) FILTER (WHERE t.gender = 'FEMALE')::text AS female
    FROM teachers t
    ${where}
    `,
    values,
  );
  const row = result.rows[0];
  return {
    total: Number(row?.total ?? "0"),
    male: Number(row?.male ?? "0"),
    female: Number(row?.female ?? "0"),
  };
}

export async function getClassStats(scope: Scope, client: DbClient = pool): Promise<{ total: number; majors: number }> {
  const values: unknown[] = [];
  let where = "";
  if (scope) {
    values.push(scope);
    where = "WHERE c.id = ANY($1::uuid[])";
  }
  const result = await client.query<{ total: string; majors: string }>(
    `
    SELECT
      COUNT(*)::text AS total,
      COUNT(DISTINCT c.major)::text AS majors
    FROM classes c
    ${where}
    `,
    values,
  );
  const row = result.rows[0];
  return {
    total: Number(row?.total ?? "0"),
    majors: Number(row?.majors ?? "0"),
  };
}

export async function getDashboardSummary(scope: Scope, client: DbClient = pool): Promise<{
  teachers: number;
  students: number;
  classes: number;
  yearly: { year: number; studentsIn: number; studentsOut: number }[];
}> {
  const [teacherStats, studentStats, classStats] = await Promise.all([
    getTeacherStats(scope, client),
    getStudentStats(scope, client),
    getClassStats(scope, client),
  ]);

  const values: unknown[] = [];
  let where = "";
  if (scope) {
    values.push(scope);
    where = "WHERE s.class_id = ANY($1::uuid[])";
  }

  // yearly derived from entry/exit years of students in scope (all statuses)
  const yearlyResult = await client.query<{ year: number; studentsIn: string; studentsOut: string }>(
    `
    WITH scoped AS (
      SELECT s.entry_year, s.exit_year
      FROM students s
      ${where}
    ),
    years AS (
      SELECT entry_year AS year FROM scoped
      UNION
      SELECT exit_year AS year FROM scoped WHERE exit_year IS NOT NULL
    )
    SELECT
      y.year AS year,
      COUNT(*) FILTER (WHERE sc.entry_year = y.year)::text AS "studentsIn",
      COUNT(*) FILTER (WHERE sc.exit_year = y.year)::text AS "studentsOut"
    FROM years y
    JOIN scoped sc ON sc.entry_year = y.year OR sc.exit_year = y.year
    GROUP BY y.year
    ORDER BY y.year ASC
    `,
    values,
  );

  return {
    teachers: teacherStats.total,
    students: studentStats.active,
    classes: classStats.total,
    yearly: yearlyResult.rows.map((r) => ({
      year: Number(r.year),
      studentsIn: Number(r.studentsIn),
      studentsOut: Number(r.studentsOut),
    })),
  };
}
