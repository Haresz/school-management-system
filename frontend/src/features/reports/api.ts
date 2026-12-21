import type {
  HomeroomReportItem,
  StudentsByClassItem,
  TeachersByClassItem,
} from "@sekolahku/shared";
import { apiFetch } from "../../lib/api-client";

export function listStudentsByClass(): Promise<StudentsByClassItem[]> {
  return apiFetch<StudentsByClassItem[]>("/api/reports/students-by-class");
}

export function listTeachersByClass(): Promise<TeachersByClassItem[]> {
  return apiFetch<TeachersByClassItem[]>("/api/reports/teachers-by-class");
}

export function listHomeroomReport(): Promise<HomeroomReportItem[]> {
  return apiFetch<HomeroomReportItem[]>("/api/reports/homeroom");
}
