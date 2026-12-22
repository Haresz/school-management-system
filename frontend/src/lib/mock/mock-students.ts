import {
  studentInputBaseSchema,
  studentInputSchema,
  type StudentInput,
  type StudentStats,
} from "@sekolahku/shared";
import { zodFieldErrors } from "../validation";
import {
  db,
  nextId,
  scopedClassIds,
  toStudent,
  type UserAccount,
} from "./mock-data";
import {
  fail,
  matchesSearch,
  ok,
  okList,
  paginate,
  parsePagination,
  type MockResponse,
} from "./mock-utils";

export function handleStudents(
  method: string,
  id: string | undefined,
  body: unknown,
  account: UserAccount,
  query: URLSearchParams,
): MockResponse {
  if (id === "stats" && method === "GET") {
    return getStats(account);
  }
  if (account.role === "GURU" && method !== "GET") {
    return fail(403, "Tidak punya akses");
  }
  if (method === "GET" && id === undefined) {
    return listStudents(account, query);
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

function visibleStudentIds(account: UserAccount): string[] | null {
  if (account.role === "ADMIN") return null;
  if (!account.teacherId) return [];
  const classIds = scopedClassIds(account.teacherId);
  return db.students
    .filter((s) => s.classId !== null && classIds.includes(s.classId))
    .map((s) => s.id);
}

function listStudents(account: UserAccount, query: URLSearchParams): MockResponse {
  const visibleIds = visibleStudentIds(account);
  const search = query.get("search") ?? undefined;
  const rows = db.students
    .filter((s) => (visibleIds === null ? true : visibleIds.includes(s.id)))
    .filter((s) => matchesSearch([s.name, s.nis], search))
    .sort((a, b) => a.name.localeCompare(b.name, "id") || a.id.localeCompare(b.id));
  const { page, pageSize } = parsePagination(query);
  const paged = paginate(rows, page, pageSize);
  return okList(paged.data.map(toStudent), paged.meta);
}

function getStats(account: UserAccount): MockResponse {
  const visibleIds = visibleStudentIds(account);
  const rows = db.students.filter((s) =>
    visibleIds === null ? true : visibleIds.includes(s.id),
  );
  const activeRows = rows.filter((s) => s.status === "ACTIVE");
  const stats: StudentStats = {
    active: activeRows.length,
    male: activeRows.filter((s) => s.gender === "MALE").length,
    female: activeRows.filter((s) => s.gender === "FEMALE").length,
  };
  return ok(stats);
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
  if (input.classId !== null && !db.classes.some((c) => c.id === input.classId)) {
    return fail(400, "Periksa kembali isian Anda", { classId: "Kelas tidak ditemukan" });
  }
  if (db.students.some((s) => s.nis === input.nis)) {
    return fail(409, "NIS sudah digunakan", { nis: "NIS sudah digunakan" });
  }
  const record = {
    id: nextId("student", "s"),
    nis: input.nis,
    name: input.name,
    gender: input.gender,
    entryYear: input.entryYear,
    exitYear: input.exitYear ?? null,
    status: input.status,
    classId: input.classId,
  };
  db.students.push(record);
  return ok(toStudent(record), 201);
}

function updateStudent(id: string, body: unknown): MockResponse {
  const record = db.students.find((s) => s.id === id);
  if (!record) return fail(404, "Siswa tidak ditemukan");
  const patch = studentInputBaseSchema.partial().safeParse(body);
  if (!patch.success) {
    return fail(400, "Periksa kembali isian Anda", zodFieldErrors(patch.error));
  }
  const merged: StudentInput = {
    nis: record.nis,
    name: record.name,
    gender: record.gender,
    entryYear: record.entryYear,
    exitYear: record.exitYear,
    status: record.status,
    classId: record.classId,
    ...patch.data,
  };
  const parsed = studentInputSchema.safeParse(merged);
  if (!parsed.success) {
    return fail(400, "Periksa kembali isian Anda", zodFieldErrors(parsed.error));
  }
  const input = parsed.data;
  if (input.classId !== null && !db.classes.some((c) => c.id === input.classId)) {
    return fail(400, "Periksa kembali isian Anda", { classId: "Kelas tidak ditemukan" });
  }
  if (db.students.some((s) => s.id !== id && s.nis === input.nis)) {
    return fail(409, "NIS sudah digunakan", { nis: "NIS sudah digunakan" });
  }
  record.nis = input.nis;
  record.name = input.name;
  record.gender = input.gender;
  record.entryYear = input.entryYear;
  record.exitYear = input.exitYear ?? null;
  record.status = input.status;
  record.classId = input.classId;
  return ok(toStudent(record));
}

function deleteStudent(id: string): MockResponse {
  const index = db.students.findIndex((s) => s.id === id);
  if (index === -1) return fail(404, "Siswa tidak ditemukan");
  db.students.splice(index, 1);
  return { status: 204 };
}
