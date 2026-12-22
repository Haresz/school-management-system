import type { PaginationMeta, Student } from "@sekolahku/shared";
import { pool } from "../lib/db.js";
import type { DbClient } from "../lib/db.js";

export type StudentRow = {
  id: string;
  nis: string;
  name: string;
  gender: "MALE" | "FEMALE";
  entryYear: number;
  exitYear: number | null;
  status: "ACTIVE" | "INACTIVE";
  classId: string | null;
  className: string | null;
};

const STUDENT_SELECT = `
  s.id,
  s.nis,
  s.name,
  s.gender,
  s.entry_year AS "entryYear",
  s.exit_year AS "exitYear",
  s.status,
  s.class_id AS "classId",
  c.name AS "className"
`;

function baseFrom(): string {
  return `
    FROM students s
    LEFT JOIN classes c ON c.id = s.class_id
  `;
}

function mapRow(row: StudentRow): Student {
  return {
    id: row.id,
    nis: row.nis,
    name: row.name,
    gender: row.gender,
    entryYear: row.entryYear,
    exitYear: row.exitYear,
    status: row.status,
    class: row.classId && row.className ? { id: row.classId, name: row.className } : null,
  };
}

export type ListStudentsParams = {
  page: number;
  pageSize: number;
  search: string | null;
  scopeClassIds: string[] | null; // null = ADMIN (all)
};

export async function listStudents(
  params: ListStudentsParams,
  client: DbClient = pool,
): Promise<{ rows: Student[]; meta: PaginationMeta }> {
  const conditions: string[] = [];
  const values: unknown[] = [];

  if (params.search) {
    values.push(`%${params.search}%`);
    const idx = values.length;
    conditions.push(`(s.name ILIKE $${idx} OR s.nis ILIKE $${idx})`);
  }

  if (params.scopeClassIds) {
    values.push(params.scopeClassIds);
    const idx = values.length;
    conditions.push(`s.class_id = ANY($${idx}::uuid[])`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const countResult = await client.query<{ total: string }>(
    `SELECT COUNT(*)::text AS total ${baseFrom()} ${where}`,
    values,
  );
  const total = Number(countResult.rows[0]?.total ?? "0");
  const totalPages = total === 0 ? 0 : Math.ceil(total / params.pageSize);
  const offset = (params.page - 1) * params.pageSize;

  values.push(params.pageSize);
  const limitIdx = values.length;
  values.push(offset);
  const offsetIdx = values.length;

  const result = await client.query<StudentRow>(
    `SELECT ${STUDENT_SELECT}
     ${baseFrom()}
     ${where}
     ORDER BY s.name ASC, s.id ASC
     LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
    values,
  );

  return {
    rows: result.rows.map(mapRow),
    meta: { page: params.page, pageSize: params.pageSize, total, totalPages },
  };
}

export async function findStudentById(
  id: string,
  client: DbClient = pool,
): Promise<Student | null> {
  const result = await client.query<StudentRow>(
    `SELECT ${STUDENT_SELECT} ${baseFrom()} WHERE s.id = $1`,
    [id],
  );
  const row = result.rows[0];
  return row ? mapRow(row) : null;
}

export async function findStudentRowById(
  id: string,
  client: DbClient = pool,
): Promise<StudentRow | null> {
  const result = await client.query<StudentRow>(
    `SELECT ${STUDENT_SELECT} ${baseFrom()} WHERE s.id = $1`,
    [id],
  );
  return result.rows[0] ?? null;
}

export type UpsertStudentInput = {
  nis: string;
  name: string;
  gender: "MALE" | "FEMALE";
  entryYear: number;
  exitYear: number | null;
  status: "ACTIVE" | "INACTIVE";
  classId: string | null;
};

export async function createStudent(
  input: UpsertStudentInput,
  client: DbClient = pool,
): Promise<string> {
  const result = await client.query<{ id: string }>(
    `
    INSERT INTO students (nis, name, gender, entry_year, exit_year, status, class_id)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING id
    `,
    [input.nis, input.name, input.gender, input.entryYear, input.exitYear, input.status, input.classId],
  );
  return result.rows[0].id;
}

export async function updateStudent(
  id: string,
  input: UpsertStudentInput,
  client: DbClient = pool,
): Promise<boolean> {
  const result = await client.query(
    `
    UPDATE students
    SET nis = $2,
        name = $3,
        gender = $4,
        entry_year = $5,
        exit_year = $6,
        status = $7,
        class_id = $8,
        updated_at = now()
    WHERE id = $1
    `,
    [id, input.nis, input.name, input.gender, input.entryYear, input.exitYear, input.status, input.classId],
  );
  return (result.rowCount ?? 0) > 0;
}

export async function deleteStudent(id: string, client: DbClient = pool): Promise<boolean> {
  const result = await client.query("DELETE FROM students WHERE id = $1", [id]);
  return (result.rowCount ?? 0) > 0;
}

export async function classExists(classId: string, client: DbClient = pool): Promise<boolean> {
  const result = await client.query<{ ok: number }>(
    "SELECT 1 AS ok FROM classes WHERE id = $1 LIMIT 1",
    [classId],
  );
  return (result.rowCount ?? 0) > 0;
}
