import type { DbClient } from "../lib/db.js";
import { pool } from "../lib/db.js";

export type Scope = string[] | null;

export async function getStudentsByClass(scope: Scope, client: DbClient = pool) {
  const values: unknown[] = [];
  let where = "";
  if (scope) {
    values.push(scope);
    where = "WHERE c.id = ANY($1::uuid[])";
  }
  const classResult = await client.query<{ id: string; name: string }>(
    `SELECT c.id, c.name FROM classes c ${where} ORDER BY c.name ASC, c.id ASC`,
    values,
  );
  const classIds = classResult.rows.map((c) => c.id);
  const studentsResult = classIds.length === 0
    ? { rows: [] as { classId: string; id: string; nis: string; name: string }[] }
    : await client.query<{ classId: string; id: string; nis: string; name: string }>(
        `
        SELECT s.class_id AS "classId", s.id, s.nis, s.name
        FROM students s
        WHERE s.class_id = ANY($1::uuid[]) AND s.status = 'ACTIVE'
        ORDER BY s.name ASC, s.id ASC
        `,
        [classIds],
      );
  const byClass = new Map<string, { id: string; nis: string; name: string }[]>();
  for (const r of studentsResult.rows) {
    const arr = byClass.get(r.classId) ?? [];
    arr.push({ id: r.id, nis: r.nis, name: r.name });
    byClass.set(r.classId, arr);
  }
  return classResult.rows.map((c) => ({
    class: { id: c.id, name: c.name },
    students: byClass.get(c.id) ?? [],
  }));
}

export async function getTeachersByClass(scope: Scope, client: DbClient = pool) {
  const values: unknown[] = [];
  let where = "";
  if (scope) {
    values.push(scope);
    where = "WHERE c.id = ANY($1::uuid[])";
  }
  const classResult = await client.query<{ id: string; name: string; homeroomTeacherId: string }>(
    `SELECT c.id, c.name, c.homeroom_teacher_id AS "homeroomTeacherId" FROM classes c ${where} ORDER BY c.name ASC, c.id ASC`,
    values,
  );
  const classIds = classResult.rows.map((c) => c.id);
  const teachersResult = classIds.length === 0
    ? { rows: [] as { classId: string; id: string; nip: string; name: string }[] }
    : await client.query<{ classId: string; id: string; nip: string; name: string }>(
        `
        SELECT tc.class_id AS "classId", t.id, t.nip, t.name
        FROM teacher_classes tc
        JOIN teachers t ON t.id = tc.teacher_id
        WHERE tc.class_id = ANY($1::uuid[])
        ORDER BY t.name ASC, t.id ASC
        `,
        [classIds],
      );
  // also include homeroom teacher info (may not be in teacher_classes)
  const homeroomIds = [...new Set(classResult.rows.map((c) => c.homeroomTeacherId))];
  const homeroomResult = homeroomIds.length === 0
    ? { rows: [] as { id: string; nip: string; name: string }[] }
    : await client.query<{ id: string; nip: string; name: string }>(
        `SELECT id, nip, name FROM teachers WHERE id = ANY($1::uuid[])`,
        [homeroomIds],
      );
  const homeroomById = new Map(homeroomResult.rows.map((t) => [t.id, t]));

  const byClass = new Map<string, { id: string; nip: string; name: string }[]>();
  for (const r of teachersResult.rows) {
    const arr = byClass.get(r.classId) ?? [];
    arr.push({ id: r.id, nip: r.nip, name: r.name });
    byClass.set(r.classId, arr);
  }

  return classResult.rows.map((c) => {
    const teaching = byClass.get(c.id) ?? [];
    const homeroom = homeroomById.get(c.homeroomTeacherId);
    const merged: { id: string; nip: string; name: string; isHomeroom: boolean }[] = [];
    const seen = new Set<string>();
    // ensure homeroom included once
    if (homeroom) {
      merged.push({ id: homeroom.id, nip: homeroom.nip, name: homeroom.name, isHomeroom: true });
      seen.add(homeroom.id);
    }
    for (const t of teaching) {
      if (seen.has(t.id)) continue;
      merged.push({ ...t, isHomeroom: false });
      seen.add(t.id);
    }
    // sort by name for stable display; but keep isHomeroom flag (contract states "include homeroom once")
    merged.sort((a, b) => a.name.localeCompare(b.name, "id") || a.id.localeCompare(b.id));
    return {
      class: { id: c.id, name: c.name },
      teachers: merged,
    };
  });
}

export async function getHomeroomReport(scope: Scope, client: DbClient = pool) {
  const values: unknown[] = [];
  let where = "";
  if (scope) {
    values.push(scope);
    where = "WHERE c.id = ANY($1::uuid[])";
  }
  const classResult = await client.query<{
    id: string; name: string; homeroomTeacherId: string; homeroomNip: string; homeroomName: string;
  }>(
    `
    SELECT c.id, c.name,
           c.homeroom_teacher_id AS "homeroomTeacherId",
           ht.nip AS "homeroomNip",
           ht.name AS "homeroomName"
    FROM classes c
    JOIN teachers ht ON ht.id = c.homeroom_teacher_id
    ${where}
    ORDER BY c.name ASC, c.id ASC
    `,
    values,
  );
  const classIds = classResult.rows.map((c) => c.id);
  const studentsResult = classIds.length === 0
    ? { rows: [] as { classId: string; id: string; nis: string; name: string }[] }
    : await client.query<{ classId: string; id: string; nis: string; name: string }>(
        `
        SELECT s.class_id AS "classId", s.id, s.nis, s.name
        FROM students s
        WHERE s.class_id = ANY($1::uuid[]) AND s.status = 'ACTIVE'
        ORDER BY s.name ASC, s.id ASC
        `,
        [classIds],
      );
  const byClass = new Map<string, { id: string; nis: string; name: string }[]>();
  for (const r of studentsResult.rows) {
    const arr = byClass.get(r.classId) ?? [];
    arr.push({ id: r.id, nis: r.nis, name: r.name });
    byClass.set(r.classId, arr);
  }
  return classResult.rows.map((c) => ({
    class: { id: c.id, name: c.name },
    homeroomTeacher: { id: c.homeroomTeacherId, nip: c.homeroomNip, name: c.homeroomName },
    students: byClass.get(c.id) ?? [],
  }));
}
