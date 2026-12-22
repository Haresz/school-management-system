import type { PaginationMeta, SchoolClass } from "@sekolahku/shared";
import { AppError } from "../lib/app-error.js";
import { withTransaction } from "../lib/db.js";
import * as classRepo from "../repositories/class-repository.js";
import { findClassIdsForTeacher, teacherHasAccessToClass } from "../repositories/scope-repository.js";
import type { AuthUser } from "../repositories/user-repository.js";

function isAdmin(user: AuthUser): boolean { return user.role === "ADMIN"; }
async function resolveScope(user: AuthUser): Promise<string[] | null> {
  if (isAdmin(user)) return null;
  if (!user.teacherId) return [];
  return findClassIdsForTeacher(user.teacherId);
}

export type ClassInput = {
  name: string;
  major: string;
  homeroomTeacherId: string;
  teacherIds: string[];
};

export async function list(
  user: AuthUser, page: number, pageSize: number, search: string | null,
): Promise<{ rows: SchoolClass[]; meta: PaginationMeta }> {
  const scopeClassIds = await resolveScope(user);
  return classRepo.listClasses({ page, pageSize, search, scopeClassIds });
}

export async function getById(user: AuthUser, id: string): Promise<SchoolClass> {
  const row = await classRepo.findClassById(id);
  if (!row) throw new AppError(404, "Kelas tidak ditemukan");
  if (!isAdmin(user)) {
    if (!user.teacherId) throw new AppError(404, "Kelas tidak ditemukan");
    const ok = await teacherHasAccessToClass(user.teacherId, id);
    if (!ok) throw new AppError(404, "Kelas tidak ditemukan");
  }
  return row;
}

export async function create(input: ClassInput): Promise<SchoolClass> {
  const id = await withTransaction(async (client) => {
    await assertTeachersActive(input.homeroomTeacherId, input.teacherIds, client);
    return classRepo.createClass(input, client);
  });
  const created = await classRepo.findClassById(id);
  if (!created) throw new AppError(500, "Gagal memuat data kelas");
  return created;
}

export async function update(id: string, patch: Partial<ClassInput>): Promise<SchoolClass> {
  await withTransaction(async (client) => {
    const exists = await classRepo.lockClassById(id, client);
    if (!exists) throw new AppError(404, "Kelas tidak ditemukan");
    const current = await classRepo.findClassRowById(id, client);
    if (!current) throw new AppError(404, "Kelas tidak ditemukan");
    const currentTeacherIds = await classRepo.getTeacherIdsForClass(id, client);
    const merged: ClassInput = {
      name: patch.name ?? current.name,
      major: patch.major ?? current.major,
      homeroomTeacherId: patch.homeroomTeacherId ?? current.homeroomTeacherId,
      teacherIds: patch.teacherIds ?? currentTeacherIds,
    };
    await assertTeachersActive(merged.homeroomTeacherId, merged.teacherIds, client);
    const ok = await classRepo.updateClass(id, merged, client);
    if (!ok) throw new AppError(404, "Kelas tidak ditemukan");
  });
  const updated = await classRepo.findClassById(id);
  if (!updated) throw new AppError(404, "Kelas tidak ditemukan");
  return updated;
}

export async function remove(id: string): Promise<void> {
  await withTransaction(async (client) => {
    const exists = await classRepo.lockClassById(id, client);
    if (!exists) throw new AppError(404, "Kelas tidak ditemukan");

    const activeCount = await classRepo.countActiveStudents(id, client);
    if (activeCount > 0) {
      throw new AppError(409, "Kelas masih memiliki siswa aktif");
    }

    // lepas siswa nonaktif agar tidak kena FK RESTRICT
    await classRepo.unassignInactiveStudents(id, client);
    await classRepo.deleteClass(id, client);
  });
}

async function assertTeachersActive(
  homeroomTeacherId: string,
  teacherIds: string[],
  client: import("../lib/db.js").DbClient,
): Promise<void> {
  const allIds = [...new Set([homeroomTeacherId, ...teacherIds])];
  const result = await client.query<{ id: string; name: string; exitYear: number | null }>(
    `SELECT id, name, exit_year AS "exitYear" FROM teachers WHERE id = ANY($1::uuid[])`,
    [allIds],
  );
  const byId = new Map(result.rows.map((r) => [r.id, r]));

  const missing = allIds.filter((id) => !byId.has(id));
  if (missing.length > 0) {
    const field = missing.includes(homeroomTeacherId) ? "homeroomTeacherId" : "teacherIds";
    throw new AppError(400, "Guru tidak ditemukan", { [field]: "Guru tidak ditemukan" });
  }

  const homeroom = byId.get(homeroomTeacherId);
  if (homeroom && homeroom.exitYear !== null) {
    throw new AppError(400, "Wali kelas harus guru yang masih aktif", { homeroomTeacherId: "Wali kelas harus guru yang masih aktif" });
  }

  const inactiveTeaching = teacherIds.filter((id) => (byId.get(id)?.exitYear ?? null) !== null);
  if (inactiveTeaching.length > 0) {
    throw new AppError(400, "Guru pengampu harus guru yang masih aktif", { teacherIds: "Guru pengampu harus guru yang masih aktif" });
  }
}
