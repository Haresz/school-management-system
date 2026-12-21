import {
  teacherInputBaseSchema,
  teacherInputSchema,
} from "@sekolahku/shared";
import { zodFieldErrors } from "../validation";
import {
  db,
  nextId,
  toTeacher,
  visibleTeachers,
  type TeacherRecord,
  type UserAccount,
} from "./mock-data";
import { fail, ok, type MockResponse } from "./mock-utils";

export function handleTeachers(
  method: string,
  id: string | undefined,
  body: unknown,
  account: UserAccount,
): MockResponse {
  if (account.role === "GURU" && method !== "GET") {
    return fail(403, "Tidak punya akses");
  }
  if (method === "GET" && id === undefined) {
    return listTeachers(account);
  }
  if (method === "GET" && id !== undefined) {
    return getTeacher(id, account);
  }
  if (method === "POST" && id === undefined) {
    return createTeacher(body);
  }
  if (method === "PATCH" && id !== undefined) {
    return updateTeacher(id, body);
  }
  if (method === "DELETE" && id !== undefined) {
    return deleteTeacher(id);
  }
  return fail(404, "Tidak ditemukan");
}

function listTeachers(account: UserAccount): MockResponse {
  const rows =
    account.role === "ADMIN" || !account.teacherId
      ? db.teachers
      : visibleTeachers(account.teacherId);
  return ok(rows.map(toTeacher));
}

function getTeacher(id: string, account: UserAccount): MockResponse {
  const record = db.teachers.find((t) => t.id === id);
  if (!record) {
    return fail(404, "Guru tidak ditemukan");
  }
  if (
    account.role === "GURU" &&
    (!account.teacherId ||
      !visibleTeachers(account.teacherId).some((t) => t.id === id))
  ) {
    return fail(404, "Guru tidak ditemukan");
  }
  return ok(toTeacher(record));
}

function createTeacher(body: unknown): MockResponse {
  const parsed = teacherInputSchema.safeParse(body);
  if (!parsed.success) {
    return fail(400, "Periksa kembali isian Anda", zodFieldErrors(parsed.error));
  }
  const input = parsed.data;
  if (db.teachers.some((t) => t.nip === input.nip)) {
    return fail(409, "NIP sudah digunakan", { nip: "NIP sudah digunakan" });
  }
  if (input.email && db.users.some((u) => u.email === input.email)) {
    return fail(409, "Email sudah digunakan", {
      email: "Email sudah digunakan",
    });
  }
  const record: TeacherRecord = {
    id: nextId("teacher", "t"),
    nip: input.nip,
    name: input.name,
  };
  db.teachers.push(record);
  if (input.email && input.password) {
    db.users.push({
      id: nextId("user", "u"),
      email: input.email,
      password: input.password,
      role: "GURU",
      teacherId: record.id,
    });
  }
  return ok(toTeacher(record), 201);
}

function updateTeacher(id: string, body: unknown): MockResponse {
  const record = db.teachers.find((t) => t.id === id);
  if (!record) {
    return fail(404, "Guru tidak ditemukan");
  }
  const patch = teacherInputBaseSchema.partial().safeParse(body);
  if (!patch.success) {
    return fail(400, "Periksa kembali isian Anda", zodFieldErrors(patch.error));
  }
  const input = patch.data;
  if ((input.email === undefined) !== (input.password === undefined)) {
    return fail(400, "Periksa kembali isian Anda", {
      password: "Email dan password harus diisi bersama",
    });
  }
  if (input.nip && db.teachers.some((t) => t.id !== id && t.nip === input.nip)) {
    return fail(409, "NIP sudah digunakan", { nip: "NIP sudah digunakan" });
  }
  if (input.email) {
    const existing = db.users.find((u) => u.email === input.email);
    if (existing && existing.teacherId !== id) {
      return fail(409, "Email sudah digunakan", {
        email: "Email sudah digunakan",
      });
    }
  }
  if (input.nip !== undefined) {
    record.nip = input.nip;
  }
  if (input.name !== undefined) {
    record.name = input.name;
  }
  if (input.email && input.password) {
    const account = db.users.find((u) => u.teacherId === id);
    if (account) {
      account.email = input.email;
      account.password = input.password;
    } else {
      db.users.push({
        id: nextId("user", "u"),
        email: input.email,
        password: input.password,
        role: "GURU",
        teacherId: id,
      });
    }
  }
  return ok(toTeacher(record));
}

function deleteTeacher(id: string): MockResponse {
  const index = db.teachers.findIndex((t) => t.id === id);
  if (index === -1) {
    return fail(404, "Guru tidak ditemukan");
  }
  if (db.classes.some((c) => c.homeroomTeacherId === id)) {
    return fail(409, "Guru masih menjadi wali kelas");
  }
  for (const cls of db.classes) {
    cls.teacherIds = cls.teacherIds.filter((tid) => tid !== id);
  }
  const accountIndex = db.users.findIndex((u) => u.teacherId === id);
  if (accountIndex !== -1) {
    db.users.splice(accountIndex, 1);
  }
  db.teachers.splice(index, 1);
  return { status: 204 };
}
