import type { PaginationMeta, SchoolClass } from "@sekolahku/shared";
import { pool } from "../lib/db.js";
import type { DbClient } from "../lib/db.js";

export type ClassRow = {
  id: string;
  name: string;
  major: string;
  homeroomTeacherId: string;
  homeroomTeacherNip: string;
  homeroomTeacherName: string;
};

const CLASS_SELECT = `
  c.id,
  c.name,
  c.major,
  c.homeroom_teacher_id AS "homeroomTeacherId",
  ht.nip AS "homeroomTeacherNip",
  ht.name AS "homeroomTeacherName"
`;

function baseFrom(): string {
  return `
    FROM classes c
    JOIN teachers ht ON ht.id = c.homeroom_teacher_id
  `;
}

export type ListClassesParams = {
  page: number;
  pageSize: number;
  search: string | null;
  scopeClassIds: string[] | null;
};

export async function listClasses(
  params: ListClassesParams,
  client: DbClient = pool,
): Promise<{ rows: SchoolClass[]; meta: PaginationMeta }> {
  const conditions: string[] = [];
  const values: unknown[] = [];

  if (params.search) {
    values.push(`%${params.search}%`);
    const idx = values.length;
    conditions.push(`(c.name ILIKE $${idx} OR c.major ILIKE $${idx})`);
  }
  if (params.scopeClassIds) {
    values.push(params.scopeClassIds);
    const idx = values.length;
    conditions.push(`c.id = ANY($${idx}::uuid[])`);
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

  const result = await client.query<ClassRow>(
    `SELECT ${CLASS_SELECT}
     ${baseFrom()}
     ${where}
     ORDER BY c.name ASC, c.id ASC
     LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
    values,
  );

  const rows = await attachClassRelations(result.rows, client);
  return {
    rows,
    meta: { page: params.page, pageSize: params.pageSize, total, totalPages },
  };
}

export async function findClassById(
  id: string,
  client: DbClient = pool,
): Promise<SchoolClass | null> {
  const result = await client.query<ClassRow>(
    `SELECT ${CLASS_SELECT} ${baseFrom()} WHERE c.id = $1`,
    [id],
  );
  const row = result.rows[0];
  if (!row) return null;
  const [mapped] = await attachClassRelations([row], client);
  return mapped ?? null;
}

async function attachClassRelations(
  rows: ClassRow[],
  client: DbClient,
): Promise<SchoolClass[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);

  const teachersResult = await client.query<{ classId: string; id: string; nip: string; name: string }>(
    `
    SELECT tc.class_id AS "classId", t.id, t.nip, t.name
    FROM teacher_classes tc
    JOIN teachers t ON t.id = tc.teacher_id
    WHERE tc.class_id = ANY($1::uuid[])
    ORDER BY t.name ASC
    `,
    [ids],
  );
  const countsResult = await client.query<{ classId: string; count: string }>(
    `
    SELECT class_id AS "classId", COUNT(*)::text AS count
    FROM students
    WHERE class_id = ANY($1::uuid[]) AND status = 'ACTIVE'
    GROUP BY class_id
    `,
    [ids],
  );

  const teachersByClass = new Map<string, { id: string; nip: string; name: string }[]>();
  for (const r of teachersResult.rows) {
    const arr = teachersByClass.get(r.classId) ?? [];
    arr.push({ id: r.id, nip: r.nip, name: r.name });
    teachersByClass.set(r.classId, arr);
  }
  const countByClass = new Map<string, number>();
  for (const r of countsResult.rows) countByClass.set(r.classId, Number(r.count));

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    major: r.major,
    homeroomTeacher: { id: r.homeroomTeacherId, nip: r.homeroomTeacherNip, name: r.homeroomTeacherName },
    teachers: teachersByClass.get(r.id) ?? [],
    activeStudentCount: countByClass.get(r.id) ?? 0,
  }));
}

export type UpsertClassInput = {
  name: string;
  major: string;
  homeroomTeacherId: string;
  teacherIds: string[];
};

export async function createClass(
  input: UpsertClassInput,
  client: DbClient,
): Promise<string> {
  const result = await client.query<{ id: string }>(
    `
    INSERT INTO classes (name, major, homeroom_teacher_id)
    VALUES ($1, $2, $3)
    RETURNING id
    `,
    [input.name, input.major, input.homeroomTeacherId],
  );
  const classId = result.rows[0].id;
  await replaceClassTeachers(classId, input.teacherIds, client);
  return classId;
}

export async function updateClass(
  id: string,
  input: UpsertClassInput,
  client: DbClient,
): Promise<boolean> {
  const result = await client.query(
    `
    UPDATE classes
    SET name = $2,
        major = $3,
        homeroom_teacher_id = $4,
        updated_at = now()
    WHERE id = $1
    `,
    [id, input.name, input.major, input.homeroomTeacherId],
  );
  if ((result.rowCount ?? 0) === 0) return false;
  await replaceClassTeachers(id, input.teacherIds, client);
  return true;
}

async function replaceClassTeachers(
  classId: string,
  teacherIds: string[],
  client: DbClient,
): Promise<void> {
  await client.query("DELETE FROM teacher_classes WHERE class_id = $1", [classId]);
  if (teacherIds.length === 0) return;
  // insert distinct
  const unique = [...new Set(teacherIds)];
  await client.query(
    `
    INSERT INTO teacher_classes (teacher_id, class_id)
    SELECT unnest($1::uuid[]), $2
    ON CONFLICT DO NOTHING
    `,
    [unique, classId],
  );
}

export async function deleteClass(id: string, client: DbClient): Promise<boolean> {
  const result = await client.query("DELETE FROM classes WHERE id = $1", [id]);
  return (result.rowCount ?? 0) > 0;
}

export async function countActiveStudents(
  classId: string,
  client: DbClient,
): Promise<number> {
  const result = await client.query<{ count: string }>(
    "SELECT COUNT(*)::text AS count FROM students WHERE class_id = $1 AND status = 'ACTIVE'",
    [classId],
  );
  return Number(result.rows[0]?.count ?? "0");
}

export async function unassignInactiveStudents(
  classId: string,
  client: DbClient,
): Promise<void> {
  await client.query(
    "UPDATE students SET class_id = NULL, updated_at = now() WHERE class_id = $1 AND status = 'INACTIVE'",
    [classId],
  );
}

export async function lockClassById(id: string, client: DbClient): Promise<boolean> {
  const result = await client.query<{ id: string }>(
    "SELECT id FROM classes WHERE id = $1 FOR UPDATE",
    [id],
  );
  return (result.rowCount ?? 0) > 0;
}

export type ClassRowFull = ClassRow & { teacherIds: string[] };

export async function findClassRowById(id: string, client: DbClient = pool): Promise<ClassRow | null> {
  const result = await client.query<ClassRow>(
    `SELECT ${CLASS_SELECT} ${baseFrom()} WHERE c.id = $1`,
    [id],
  );
  return result.rows[0] ?? null;
}

export async function getTeacherIdsForClass(id: string, client: DbClient = pool): Promise<string[]> {
  const result = await client.query<{ teacherId: string }>(
    `SELECT teacher_id AS "teacherId" FROM teacher_classes WHERE class_id = $1 ORDER BY teacher_id ASC`,
    [id],
  );
  return result.rows.map((r) => r.teacherId);
}
