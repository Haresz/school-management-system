import type { PaginationMeta, Teacher } from "@sekolahku/shared";
import { AppError } from "../lib/app-error.js";
import { withTransaction } from "../lib/db.js";
import { hashPassword } from "../lib/password.js";
import { findClassIdsForTeacher } from "../repositories/scope-repository.js";
import * as teacherRepo from "../repositories/teacher-repository.js";
import type { AuthUser } from "../repositories/user-repository.js";

function isAdmin(user: AuthUser): boolean {
  return user.role === "ADMIN";
}

async function resolveScope(user: AuthUser): Promise<string[] | null> {
  if (isAdmin(user)) return null;
  if (!user.teacherId) return [];
  return findClassIdsForTeacher(user.teacherId);
}

export type TeacherCreateInput = {
  nip: string;
  name: string;
  gender: "MALE" | "FEMALE";
  entryYear: number;
  exitYear?: number | null;
  email?: string | null;
  password?: string | null;
};

export type TeacherPatchInput = Partial<TeacherCreateInput>;

export async function list(
  user: AuthUser,
  page: number,
  pageSize: number,
  search: string | null,
): Promise<{ rows: Teacher[]; meta: PaginationMeta }> {
  const scopeClassIds = await resolveScope(user);
  return teacherRepo.listTeachers({ page, pageSize, search, scopeClassIds });
}

export async function getById(user: AuthUser, id: string): Promise<Teacher> {
  const teacher = await teacherRepo.findTeacherById(id);
  if (!teacher) throw new AppError(404, "Guru tidak ditemukan");
  if (!isAdmin(user)) {
    if (!user.teacherId) throw new AppError(404, "Guru tidak ditemukan");
    const scope = await findClassIdsForTeacher(user.teacherId);
    const inScope = teacher.classes.some((c) => scope.includes(c.id)) || teacher.homeroomOf.some((c) => scope.includes(c.id));
    if (!inScope) throw new AppError(404, "Guru tidak ditemukan");
  }
  return teacher;
}

export async function create(input: TeacherCreateInput): Promise<Teacher> {
  validateYears(input.entryYear, input.exitYear ?? null);

  const teacherId = await withTransaction(async (client) => {
    const id = await teacherRepo.createTeacher({
      nip: input.nip,
      name: input.name,
      gender: input.gender,
      entryYear: input.entryYear,
      exitYear: input.exitYear ?? null,
    }, client);

    if (input.email && input.password) {
      const passwordHash = await hashPassword(input.password);
      await client.query(
        `
        INSERT INTO users (email, password_hash, role, teacher_id)
        VALUES ($1, $2, 'GURU', $3)
        `,
        [input.email, passwordHash, id],
      );
    }
    return id;
  });

  const created = await teacherRepo.findTeacherById(teacherId);
  if (!created) throw new AppError(500, "Gagal memuat data guru");
  return created;
}

export async function update(id: string, patch: TeacherPatchInput): Promise<Teacher> {
  const updated = await withTransaction(async (client) => {
    const current = await teacherRepo.lockTeacherById(id, client);
    if (!current) throw new AppError(404, "Guru tidak ditemukan");

    const next = {
      nip: patch.nip ?? current.nip,
      name: patch.name ?? current.name,
      gender: patch.gender ?? current.gender,
      entryYear: patch.entryYear ?? current.entryYear,
      exitYear: patch.exitYear !== undefined ? (patch.exitYear ?? null) : current.exitYear,
    };
    validateYears(next.entryYear, next.exitYear);

    // exitYear diset (guru menjadi nonaktif): tidak boleh jika wali kelas
    const becameInactive = next.exitYear !== null;
    if (becameInactive) {
      const homeroomCount = await teacherRepo.countHomeroomClasses(id, client);
      if (homeroomCount > 0) {
        throw new AppError(409, "Guru ini masih menjadi wali kelas");
      }
      // lepas dari daftar pengampu (guru non-wali dinonaktifkan)
      await teacherRepo.removeTeacherFromAllTeaching(id, client);
    }

    await teacherRepo.updateTeacher(id, next, client);

    // akun guru: email/password
    if (patch.email !== undefined || patch.password !== undefined) {
      const nextEmail = patch.email !== undefined ? patch.email : current.email;
      const nextPassword = patch.password;

      if (nextEmail && nextPassword) {
        const passwordHash = await hashPassword(nextPassword);
        // upsert by teacher_id
        const existing = await client.query<{ id: string }>(
          "SELECT id FROM users WHERE teacher_id = $1 FOR UPDATE",
          [id],
        );
        if ((existing.rowCount ?? 0) > 0) {
          await client.query(
            "UPDATE users SET email = $2, password_hash = $3, updated_at = now() WHERE teacher_id = $1",
            [id, nextEmail, passwordHash],
          );
        } else {
          await client.query(
            "INSERT INTO users (email, password_hash, role, teacher_id) VALUES ($1, $2, 'GURU', $3)",
            [nextEmail, passwordHash, id],
          );
        }
      } else if (nextEmail && !nextPassword) {
        // update email only if account exists; if not, require password (contract says together create/update)
        const existing = await client.query<{ id: string }>(
          "SELECT id FROM users WHERE teacher_id = $1 FOR UPDATE",
          [id],
        );
        if ((existing.rowCount ?? 0) > 0) {
          await client.query(
            "UPDATE users SET email = $2, updated_at = now() WHERE teacher_id = $1",
            [id, nextEmail],
          );
        } else {
          throw new AppError(400, "Password wajib diisi saat membuat akun guru", { password: "Password wajib diisi" });
        }
      } else if (!nextEmail && nextPassword) {
        throw new AppError(400, "Email wajib diisi saat mengatur akun guru", { email: "Email wajib diisi" });
      }
      // nextEmail null/empty and no password -> leave as is (do not delete account implicitly)
    }

    return id;
  });

  const teacher = await teacherRepo.findTeacherById(updated);
  if (!teacher) throw new AppError(404, "Guru tidak ditemukan");
  return teacher;
}

export async function remove(id: string): Promise<void> {
  await withTransaction(async (client) => {
    const current = await teacherRepo.lockTeacherById(id, client);
    if (!current) throw new AppError(404, "Guru tidak ditemukan");
    const homeroomCount = await teacherRepo.countHomeroomClasses(id, client);
    if (homeroomCount > 0) {
      throw new AppError(409, "Guru masih menjadi wali kelas");
    }
    // user akan terhapus cascade oleh FK users.teacher_id ON DELETE CASCADE
    await teacherRepo.deleteTeacher(id, client);
  });
}

function validateYears(entryYear: number, exitYear: number | null): void {
  if (exitYear !== null && exitYear < entryYear) {
    throw new AppError(400, "Tahun keluar tidak boleh sebelum tahun masuk", {
      exitYear: "Tahun keluar tidak boleh sebelum tahun masuk",
    });
  }
}
