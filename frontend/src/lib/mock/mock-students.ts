import {
  studentInputBaseSchema,
  studentInputSchema,
  type StudentInput,
} from "@sekolahku/shared";
import { zodFieldErrors } from "../validation";
import {
  db,
  nextId,
  scopedClassIds,
  toStudent,
  type UserAccount,
} from "./mock-data";
import { fail, ok, type MockResponse } from "./mock-utils";

export function handleStudents(
  method: string,
  id: string | undefined,
  body: unknown,
  account: UserAccount,
): MockResponse {
  if (account.role === "GURU" && method !== "GET") {
    return fail(403, "Tidak punya akses");
  }
  if (method === "GET" && id === undefined) {
    return listStudents(account);
  }
  if (method === "GET" && id !== undefined) {
    return getStudent(id, account);
  }
  if (method === "POST" && id === undefined) {
    return createStudent(body);
  }
  if (method === "PATCH" && id !== undefined) {
    return updateStudent(id, body);
  }
  if (method === "DELETE" && id !== undefined) {
    return deleteStudent(id);
  }
  return fail(404, "Tidak ditemukan");
}

// null berarti tanpa batasan (ADMIN); selain itu daftar id yang terlihat.
function visibleStudentIds(account: UserAccount): string[] | null {
  if (account.role === "ADMIN") {
    return null;
  }
  if (!account.teacherId) {
    return [];
  }
  const classIds = scopedClassIds(account.teacherId);
  return db.students
    .filter((s) => s.classId !== null && classIds.includes(s.classId))
    .map((s) => s.id);
}

function listStudents(account: UserAccount): MockResponse {
  const visibleIds = visibleStudentIds(account);
  const rows =
    visibleIds === null
      ? db.students
      : db.students.filter((s) => visibleIds.includes(s.id));
  return ok(rows.map(toStudent));
}

function getStudent(id: string, account: UserAccount): MockResponse {
  const record = db.students.find((s) => s.id === id);
  const visibleIds = visibleStudentIds(account);
  if (!record || (visibleIds !== null && !visibleIds.includes(id))) {
    return fail(404, "Siswa tidak ditemukan");
  }
  return ok(toStudent(record));
}

function createStudent(body: unknown): MockResponse {
  const parsed = studentInputSchema.safeParse(body);
  if (!parsed.success) {
    return fail(400, "Periksa kembali isian Anda", zodFieldErrors(parsed.error));
  }
  const input = parsed.data;
  if (
    input.classId !== null &&
    !db.classes.some((c) => c.id === input.classId)
  ) {
    return fail(400, "Periksa kembali isian Anda", {
      classId: "Kelas tidak ditemukan",
    });
  }
  if (db.students.some((s) => s.nis === input.nis)) {
    return fail(409, "NIS sudah digunakan", { nis: "NIS sudah digunakan" });
  }
  const record = { id: nextId("student", "s"), ...input };
  db.students.push(record);
  return ok(toStudent(record), 201);
}

function updateStudent(id: string, body: unknown): MockResponse {
  const record = db.students.find((s) => s.id === id);
  if (!record) {
    return fail(404, "Siswa tidak ditemukan");
  }
  const patch = studentInputBaseSchema.partial().safeParse(body);
  if (!patch.success) {
    return fail(400, "Periksa kembali isian Anda", zodFieldErrors(patch.error));
  }
  const merged: StudentInput = {
    nis: record.nis,
    name: record.name,
    status: record.status,
    classId: record.classId,
    ...patch.data,
  };
  const parsed = studentInputSchema.safeParse(merged);
  if (!parsed.success) {
    return fail(400, "Periksa kembali isian Anda", zodFieldErrors(parsed.error));
  }
  const input = parsed.data;
  if (
    input.classId !== null &&
    !db.classes.some((c) => c.id === input.classId)
  ) {
    return fail(400, "Periksa kembali isian Anda", {
      classId: "Kelas tidak ditemukan",
    });
  }
  if (db.students.some((s) => s.id !== id && s.nis === input.nis)) {
    return fail(409, "NIS sudah digunakan", { nis: "NIS sudah digunakan" });
  }
  record.nis = input.nis;
  record.name = input.name;
  record.status = input.status;
  record.classId = input.classId;
  return ok(toStudent(record));
}

function deleteStudent(id: string): MockResponse {
  const index = db.students.findIndex((s) => s.id === id);
  if (index === -1) {
    return fail(404, "Siswa tidak ditemukan");
  }
  db.students.splice(index, 1);
  return { status: 204 };
}
