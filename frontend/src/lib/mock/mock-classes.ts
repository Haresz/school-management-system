import { classInputSchema } from "@sekolahku/shared";
import { zodFieldErrors } from "../validation";
import {
  db,
  nextId,
  scopedClassIds,
  toSchoolClass,
  type ClassRecord,
  type UserAccount,
} from "./mock-data";
import { fail, ok, type MockResponse } from "./mock-utils";

export function handleClasses(
  method: string,
  id: string | undefined,
  body: unknown,
  account: UserAccount,
): MockResponse {
  if (account.role === "GURU" && method !== "GET") {
    return fail(403, "Tidak punya akses");
  }
  if (method === "GET" && id === undefined) {
    return listClasses(account);
  }
  if (method === "GET" && id !== undefined) {
    return getClass(id, account);
  }
  if (method === "POST" && id === undefined) {
    return createClass(body);
  }
  if (method === "PATCH" && id !== undefined) {
    return updateClass(id, body);
  }
  if (method === "DELETE" && id !== undefined) {
    return deleteClass(id);
  }
  return fail(404, "Tidak ditemukan");
}

function isVisible(account: UserAccount, record: ClassRecord): boolean {
  if (account.role === "ADMIN") {
    return true;
  }
  return (
    account.teacherId !== null &&
    scopedClassIds(account.teacherId).includes(record.id)
  );
}

function listClasses(account: UserAccount): MockResponse {
  return ok(db.classes.filter((c) => isVisible(account, c)).map(toSchoolClass));
}

function getClass(id: string, account: UserAccount): MockResponse {
  const record = db.classes.find((c) => c.id === id);
  if (!record || !isVisible(account, record)) {
    return fail(404, "Kelas tidak ditemukan");
  }
  return ok(toSchoolClass(record));
}

// Referensi guru harus ada; mengembalikan respons error atau null bila valid.
function validateTeacherRefs(
  homeroomTeacherId: string,
  teacherIds: string[],
): MockResponse | null {
  if (!db.teachers.some((t) => t.id === homeroomTeacherId)) {
    return fail(400, "Periksa kembali isian Anda", {
      homeroomTeacherId: "Guru tidak ditemukan",
    });
  }
  if (teacherIds.some((tid) => !db.teachers.some((t) => t.id === tid))) {
    return fail(400, "Periksa kembali isian Anda", {
      teacherIds: "Guru tidak ditemukan",
    });
  }
  return null;
}

function createClass(body: unknown): MockResponse {
  const parsed = classInputSchema.safeParse(body);
  if (!parsed.success) {
    return fail(400, "Periksa kembali isian Anda", zodFieldErrors(parsed.error));
  }
  const input = parsed.data;
  const refError = validateTeacherRefs(input.homeroomTeacherId, input.teacherIds);
  if (refError) {
    return refError;
  }
  if (db.classes.some((c) => c.name === input.name)) {
    return fail(409, "Nama kelas sudah digunakan", {
      name: "Nama kelas sudah digunakan",
    });
  }
  const record: ClassRecord = { id: nextId("class", "c"), ...input };
  db.classes.push(record);
  return ok(toSchoolClass(record), 201);
}

function updateClass(id: string, body: unknown): MockResponse {
  const record = db.classes.find((c) => c.id === id);
  if (!record) {
    return fail(404, "Kelas tidak ditemukan");
  }
  const patch = classInputSchema.partial().safeParse(body);
  if (!patch.success) {
    return fail(400, "Periksa kembali isian Anda", zodFieldErrors(patch.error));
  }
  const merged = {
    name: patch.data.name ?? record.name,
    homeroomTeacherId:
      patch.data.homeroomTeacherId ?? record.homeroomTeacherId,
    teacherIds: patch.data.teacherIds ?? record.teacherIds,
  };
  const refError = validateTeacherRefs(merged.homeroomTeacherId, merged.teacherIds);
  if (refError) {
    return refError;
  }
  if (db.classes.some((c) => c.id !== id && c.name === merged.name)) {
    return fail(409, "Nama kelas sudah digunakan", {
      name: "Nama kelas sudah digunakan",
    });
  }
  record.name = merged.name;
  record.homeroomTeacherId = merged.homeroomTeacherId;
  record.teacherIds = merged.teacherIds;
  return ok(toSchoolClass(record));
}

function deleteClass(id: string): MockResponse {
  const index = db.classes.findIndex((c) => c.id === id);
  if (index === -1) {
    return fail(404, "Kelas tidak ditemukan");
  }
  if (
    db.students.some((s) => s.classId === id && s.status === "ACTIVE")
  ) {
    return fail(409, "Kelas masih memiliki siswa aktif");
  }
  for (const student of db.students) {
    if (student.classId === id) {
      student.classId = null;
    }
  }
  db.classes.splice(index, 1);
  return { status: 204 };
}
