import type { DbClient } from "../lib/db.js";
import { pool } from "../lib/db.js";

// Kelas yang diampu (mengajar atau wali) oleh guru. Dipakai untuk scope GURU.
export async function findClassIdsForTeacher(
  teacherId: string,
  client: DbClient = pool,
): Promise<string[]> {
  const result = await client.query<{ id: string }>(
    `
    SELECT c.id
    FROM classes c
    WHERE c.homeroom_teacher_id = $1
       OR EXISTS (
         SELECT 1 FROM teacher_classes tc
         WHERE tc.class_id = c.id AND tc.teacher_id = $1
       )
    `,
    [teacherId],
  );
  return result.rows.map((r) => r.id);
}

export async function teacherHasAccessToClass(
  teacherId: string,
  classId: string,
  client: DbClient = pool,
): Promise<boolean> {
  const result = await client.query<{ ok: number }>(
    `
    SELECT 1 AS ok
    FROM classes c
    WHERE c.id = $2
      AND (
        c.homeroom_teacher_id = $1
        OR EXISTS (
          SELECT 1 FROM teacher_classes tc
          WHERE tc.class_id = c.id AND tc.teacher_id = $1
        )
      )
    LIMIT 1
    `,
    [teacherId, classId],
  );
  return (result.rowCount ?? 0) > 0;
}
