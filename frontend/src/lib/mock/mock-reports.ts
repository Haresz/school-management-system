import {
  classRefOf,
  db,
  scopedClassIds,
  teacherRefOf,
  type ClassRecord,
  type UserAccount,
} from "./mock-data";
import { fail, ok, type MockResponse } from "./mock-utils";

export function handleReports(
  method: string,
  report: string | undefined,
  account: UserAccount,
): MockResponse {
  if (method !== "GET") {
    return fail(404, "Tidak ditemukan");
  }
  const classes = reportClasses(account);
  switch (report) {
    case "students-by-class":
      return ok(
        classes.map((cls) => ({
          class: classRefOf(cls),
          students: activeStudentsOf(cls.id),
        })),
      );
    case "teachers-by-class":
      return ok(classes.map(teachersByClassItem));
    case "homeroom":
      return ok(
        classes.map((cls) => ({
          class: classRefOf(cls),
          homeroomTeacher: teacherRefOf(homeroomOf(cls)),
          students: activeStudentsOf(cls.id),
        })),
      );
    default:
      return fail(404, "Tidak ditemukan");
  }
}

// Laporan hanya memuat kelas dalam scope (untuk GURU), urut nama kelas.
function reportClasses(account: UserAccount): ClassRecord[] {
  let rows: ClassRecord[];
  if (account.role === "ADMIN") {
    rows = db.classes;
  } else if (account.teacherId) {
    const ids = scopedClassIds(account.teacherId);
    rows = db.classes.filter((c) => ids.includes(c.id));
  } else {
    rows = [];
  }
  return [...rows].sort((a, b) => a.name.localeCompare(b.name, "id"));
}

function activeStudentsOf(classId: string) {
  return db.students
    .filter((s) => s.classId === classId && s.status === "ACTIVE")
    .map((s) => ({ id: s.id, nis: s.nis, name: s.name }));
}

function homeroomOf(cls: ClassRecord) {
  const homeroom = db.teachers.find((t) => t.id === cls.homeroomTeacherId);
  if (!homeroom) {
    throw new Error("Data wali kelas tidak konsisten");
  }
  return homeroom;
}

// Wali kelas masuk daftar tepat satu kali (di urutan pertama).
function teachersByClassItem(cls: ClassRecord) {
  const ids = [
    cls.homeroomTeacherId,
    ...cls.teacherIds.filter((id) => id !== cls.homeroomTeacherId),
  ];
  return {
    class: classRefOf(cls),
    teachers: ids.map((id) => {
      const teacher = db.teachers.find((t) => t.id === id);
      if (!teacher) {
        throw new Error("Data guru pengampu tidak konsisten");
      }
      return {
        id: teacher.id,
        nip: teacher.nip,
        name: teacher.name,
        isHomeroom: id === cls.homeroomTeacherId,
      };
    }),
  };
}
