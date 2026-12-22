import type { DashboardSummary, YearlySummaryItem } from "@sekolahku/shared";
import { db, scopedClassIds, type UserAccount } from "./mock-data";
import { ok, type MockResponse } from "./mock-utils";

export function handleDashboard(
  method: string,
  segment: string | undefined,
  account: UserAccount,
): MockResponse {
  if (method !== "GET" || segment !== "summary") {
    return { status: 404, body: { error: { message: "Tidak ditemukan" } } };
  }

  const isAdmin = account.role === "ADMIN";
  const classIds =
    isAdmin || !account.teacherId ? null : scopedClassIds(account.teacherId);

  const classes = classIds === null ? db.classes : db.classes.filter((c) => classIds.includes(c.id));
  const students = classIds === null
    ? db.students
    : db.students.filter((s) => s.classId !== null && classIds.includes(s.classId));

  // Guru aktif dalam scope.
  let teachers = isAdmin || !account.teacherId ? db.teachers : db.teachers.filter((t) => {
    // visible teachers: self + teachers in scoped classes
    if (t.id === account.teacherId) return true;
    return classes.some((c) => c.homeroomTeacherId === t.id || c.teacherIds.includes(t.id));
  });
  teachers = teachers.filter((t) => t.exitYear === null);

  const yearSet = new Set<number>();
  for (const s of students) {
    yearSet.add(s.entryYear);
    if (s.exitYear !== null) yearSet.add(s.exitYear);
  }
  // Pastikan rentang tahun terlihat walau kosong.
  if (yearSet.size === 0) {
    const y = new Date().getFullYear();
    yearSet.add(y);
  }
  const years = [...yearSet].sort((a, b) => a - b);
  const yearly: YearlySummaryItem[] = years.map((year) => ({
    year,
    studentsIn: students.filter((s) => s.entryYear === year).length,
    studentsOut: students.filter((s) => s.exitYear === year).length,
  }));

  const summary: DashboardSummary = {
    teachers: teachers.length,
    students: students.filter((s) => s.status === "ACTIVE").length,
    classes: classes.length,
    yearly,
  };
  return ok(summary);
}
