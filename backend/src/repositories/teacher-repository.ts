import type { Teacher, PaginationMeta } from "@sekolahku/shared";
import { pool } from "../lib/db.js";
import type { DbClient } from "../lib/db.js";

export type TeacherRow = {
  id: string;
  nip: string;
  name: string;
  gender: "MALE" | "FEMALE";
  entryYear: number;
  exitYear: number | null;
  email: string | null;
};

const TEACHER_SELECT = `
  t.id,
  t.nip,
  t.name,
  t.gender,
  t.entry_year AS "entryYear",
  t.exit_year AS "exitYear",
  u.email
`;

function baseFrom(): string {
  return `
    FROM teachers t
    LEFT JOIN users u ON u.teacher_id = t.id
  `;
}

export type ListTeachersParams = {
  page: number;
  pageSize: number;
  search: string | null;
  scopeClassIds: string[] | null; // null = no scope (ADMIN)
};

export async function listTeachers(
  params: ListTeachersParams,
  client: DbClient = pool,
): Promise<{ rows: Teacher[]; meta: PaginationMeta }> {
  const conditions: string[] = [];
  const values: unknown[] = [];

  if (params.search) {
    values.push(`%${params.search}%`);
    const idx = values.length;
    conditions.push(`(t.name ILIKE $${idx} OR t.nip ILIKE $${idx})`);
  }

  if (params.scopeClassIds) {
    values.push(params.scopeClassIds);
    const idx = values.length;
    // guru yang mengajar/wali di kelas dalam scope
    conditions.push(`(
      EXISTS (SELECT 1 FROM classes c WHERE c.homeroom_teacher_id = t.id AND c.id = ANY($${idx}::uuid[]))
      OR EXISTS (SELECT 1 FROM teacher_classes tc WHERE tc.teacher_id = t.id AND tc.class_id = ANY($${idx}::uuid[]))
    )`);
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

  const result = await client.query<TeacherRow>(
    `SELECT ${TEACHER_SELECT}
     ${baseFrom()}
     ${where}
     ORDER BY t.name ASC, t.id ASC
     LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
    values,
  );

  const teachers = await attachTeacherRelations(result.rows, client);
  return {
    rows: teachers,
    meta: { page: params.page, pageSize: params.pageSize, total, totalPages },
  };
}

export async function findTeacherById(
  id: string,
  client: DbClient = pool,
): Promise<Teacher | null> {
  const result = await client.query<TeacherRow>(
    `SELECT ${TEACHER_SELECT} ${baseFrom()} WHERE t.id = $1`,
    [id],
  );
  const row = result.rows[0];
  if (!row) return null;
  const [teacher] = await attachTeacherRelations([row], client);
  return teacher ?? null;
}

export async function findTeacherRowById(
  id: string,
  client: DbClient = pool,
): Promise<TeacherRow | null> {
  const result = await client.query<TeacherRow>(
    `SELECT ${TEACHER_SELECT} ${baseFrom()} WHERE t.id = $1`,
    [id],
  );
  return result.rows[0] ?? null;
}

async function attachTeacherRelations(
  rows: TeacherRow[],
  client: DbClient,
): Promise<Teacher[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);

  const classesResult = await client.query<{ teacherId: string; id: string; name: string }>(
    `
    SELECT tc.teacher_id AS "teacherId", c.id, c.name
    FROM teacher_classes tc
    JOIN classes c ON c.id = tc.class_id
    WHERE tc.teacher_id = ANY($1::uuid[])
    ORDER BY c.name ASC
    `,
    [ids],
  );
  const homeroomResult = await client.query<{ teacherId: string; id: string; name: string }>(
    `
    SELECT c.homeroom_teacher_id AS "teacherId", c.id, c.name
    FROM classes c
    WHERE c.homeroom_teacher_id = ANY($1::uuid[])
    ORDER BY c.name ASC
    `,
    [ids],
  );

  const classesByTeacher = new Map<string, { id: string; name: string }[]>();
  for (const r of classesResult.rows) {
    const arr = classesByTeacher.get(r.teacherId) ?? [];
    arr.push({ id: r.id, name: r.name });
    classesByTeacher.set(r.teacherId, arr);
  }
  const homeroomByTeacher = new Map<string, { id: string; name: string }[]>();
  for (const r of homeroomResult.rows) {
    const arr = homeroomByTeacher.get(r.teacherId) ?? [];
    arr.push({ id: r.id, name: r.name });
    homeroomByTeacher.set(r.teacherId, arr);
  }

  return rows.map((r) => ({
    id: r.id,
    nip: r.nip,
    name: r.name,
    gender: r.gender,
    entryYear: r.entryYear,
    exitYear: r.exitYear,
    email: r.email,
    classes: classesByTeacher.get(r.id) ?? [],
    homeroomOf: homeroomByTeacher.get(r.id) ?? [],
  }));
}

export type CreateTeacherInput = {
  nip: string;
  name: string;
  gender: "MALE" | "FEMALE";
  entryYear: number;
  exitYear: number | null;
};

export async function createTeacher(
  input: CreateTeacherInput,
  client: DbClient = pool,
): Promise<string> {
  const result = await client.query<{ id: string }>(
    `
    INSERT INTO teachers (nip, name, gender, entry_year, exit_year)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id
    `,
    [input.nip, input.name, input.gender, input.entryYear, input.exitYear],
  );
  return result.rows[0].id;
}

export type UpdateTeacherInput = CreateTeacherInput;

export async function updateTeacher(
  id: string,
  input: UpdateTeacherInput,
  client: DbClient = pool,
): Promise<boolean> {
  const result = await client.query(
    `
    UPDATE teachers
    SET nip = $2,
        name = $3,
        gender = $4,
        entry_year = $5,
        exit_year = $6,
        updated_at = now()
    WHERE id = $1
    `,
    [id, input.nip, input.name, input.gender, input.entryYear, input.exitYear],
  );
  return (result.rowCount ?? 0) > 0;
}

export async function deleteTeacher(id: string, client: DbClient = pool): Promise<boolean> {
  const result = await client.query("DELETE FROM teachers WHERE id = $1", [id]);
  return (result.rowCount ?? 0) > 0;
}

export async function isHomeroomTeacher(id: string, client: DbClient = pool): Promise<boolean> {
  const result = await client.query<{ ok: number }>(
    "SELECT 1 AS ok FROM classes WHERE homeroom_teacher_id = $1 LIMIT 1",
    [id],
  );
  return (result.rowCount ?? 0) > 0;
}

export async function countHomeroomClasses(id: string, client: DbClient = pool): Promise<number> {
  const result = await client.query<{ count: string }>(
    "SELECT COUNT(*)::text AS count FROM classes WHERE homeroom_teacher_id = $1",
    [id],
  );
  return Number(result.rows[0]?.count ?? "0");
}

export async function removeTeacherFromAllTeaching(
  teacherId: string,
  client: DbClient = pool,
): Promise<void> {
  await client.query("DELETE FROM teacher_classes WHERE teacher_id = $1", [teacherId]);
}

export async function lockTeacherById(
  id: string,
  client: DbClient,
): Promise<TeacherRow | null> {
  const result = await client.query<TeacherRow>(
    `SELECT ${TEACHER_SELECT} ${baseFrom()} WHERE t.id = $1 FOR UPDATE OF t`,
    [id],
  );
  return result.rows[0] ?? null;
}
