import type { PaginationMeta, Student } from "@sekolahku/shared";
import { AppError } from "../lib/app-error.js";
import { withTransaction } from "../lib/db.js";
import { findClassIdsForTeacher, teacherHasAccessToClass } from "../repositories/scope-repository.js";
import * as studentRepo from "../repositories/student-repository.js";
import type { AuthUser } from "../repositories/user-repository.js";

function isAdmin(user: AuthUser): boolean { return user.role === "ADMIN"; }

async function resolveScope(user: AuthUser): Promise<string[] | null> {
  if (isAdmin(user)) return null;
  if (!user.teacherId) return [];
  return findClassIdsForTeacher(user.teacherId);
}

export type StudentInput = {
  nis: string;
  name: string;
  gender: "MALE" | "FEMALE";
  entryYear: number;
  exitYear?: number | null;
  status: "ACTIVE" | "INACTIVE";
  classId?: string | null;
};

export async function list(
  user: AuthUser, page: number, pageSize: number, search: string | null,
): Promise<{ rows: Student[]; meta: PaginationMeta }> {
  const scopeClassIds = await resolveScope(user);
  return studentRepo.listStudents({ page, pageSize, search, scopeClassIds });
}

export async function getById(user: AuthUser, id: string): Promise<Student> {
  const student = await studentRepo.findStudentById(id);
  if (!student) throw new AppError(404, "Siswa tidak ditemukan");
  if (!isAdmin(user)) {
    if (!user.teacherId) throw new AppError(404, "Siswa tidak ditemukan");
    const classId = student.class?.id;
    if (!classId) throw new AppError(404, "Siswa tidak ditemukan");
    const ok = await teacherHasAccessToClass(user.teacherId, classId);
    if (!ok) throw new AppError(404, "Siswa tidak ditemukan");
  }
  return student;
}

export async function create(input: StudentInput): Promise<Student> {
  const normalized = normalizeAndValidate(input);
  const id = await withTransaction(async (client) => {
    if (normalized.classId) {
      const exists = await studentRepo.classExists(normalized.classId, client);
      if (!exists) throw new AppError(400, "Kelas tidak ditemukan", { classId: "Kelas tidak ditemukan" });
    }
    return studentRepo.createStudent(normalized, client);
  });
  const created = await studentRepo.findStudentById(id);
  if (!created) throw new AppError(500, "Gagal memuat data siswa");
  return created;
}

export async function update(id: string, patch: Partial<StudentInput>): Promise<Student> {
  const updated = await withTransaction(async (client) => {
    const current = await studentRepo.findStudentRowById(id, client);
    if (!current) throw new AppError(404, "Siswa tidak ditemukan");
    const merged: StudentInput = {
      nis: patch.nis ?? current.nis,
      name: patch.name ?? current.name,
      gender: patch.gender ?? current.gender,
      entryYear: patch.entryYear ?? current.entryYear,
      exitYear: patch.exitYear !== undefined ? patch.exitYear : current.exitYear,
      status: patch.status ?? current.status,
      classId: patch.classId !== undefined ? patch.classId : current.classId,
    };
    const normalized = normalizeAndValidate(merged);
    if (normalized.classId) {
      const exists = await studentRepo.classExists(normalized.classId, client);
      if (!exists) throw new AppError(400, "Kelas tidak ditemukan", { classId: "Kelas tidak ditemukan" });
    }
    await studentRepo.updateStudent(id, normalized, client);
    return id;
  });
  const student = await studentRepo.findStudentById(updated);
  if (!student) throw new AppError(404, "Siswa tidak ditemukan");
  return student;
}

export async function remove(id: string): Promise<void> {
  const deleted = await studentRepo.deleteStudent(id);
  if (!deleted) throw new AppError(404, "Siswa tidak ditemukan");
}

function normalizeAndValidate(input: StudentInput): {
  nis: string; name: string; gender: "MALE" | "FEMALE"; entryYear: number; exitYear: number | null; status: "ACTIVE" | "INACTIVE"; classId: string | null;
} {
  const exitYear = input.exitYear ?? null;
  const classId = input.classId ?? null;
  if (exitYear !== null && exitYear < input.entryYear) {
    throw new AppError(400, "Tahun keluar tidak boleh sebelum tahun masuk", { exitYear: "Tahun keluar tidak boleh sebelum tahun masuk" });
  }
  if (exitYear !== null && input.status === "ACTIVE") {
    throw new AppError(400, "Siswa dengan tahun keluar harus berstatus INACTIVE", { status: "Status harus INACTIVE jika tahun keluar diisi" });
  }
  if (input.status === "ACTIVE" && !classId) {
    throw new AppError(400, "Siswa aktif harus memiliki kelas", { classId: "Kelas wajib diisi untuk siswa aktif" });
  }
  return {
    nis: input.nis,
    name: input.name,
    gender: input.gender,
    entryYear: input.entryYear,
    exitYear,
    status: input.status,
    classId,
  };
}
