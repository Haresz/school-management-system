import type { PagedList, Teacher, TeacherInput, TeacherStats } from "@sekolahku/shared";
import { apiFetch } from "../../lib/api-client";

export type ListTeachersParams = {
  page?: number;
  pageSize?: number;
  search?: string;
};

export function listTeachers(params: ListTeachersParams = {}): Promise<PagedList<Teacher>> {
  return apiFetch<PagedList<Teacher>>("/api/teachers", { query: params as Record<string, string | number | undefined> });
}

export async function listAllTeachers(): Promise<Teacher[]> {
  const first = await listTeachers({ page: 1, pageSize: 100 });
  const rows = [...first.data];
  for (let page = 2; page <= first.meta.totalPages; page += 1) {
    const next = await listTeachers({ page, pageSize: 100 });
    rows.push(...next.data);
  }
  return rows;
}

export function getTeacherStats(): Promise<TeacherStats> {
  return apiFetch<TeacherStats>("/api/teachers/stats");
}

export function createTeacher(input: TeacherInput): Promise<Teacher> {
  return apiFetch<Teacher>("/api/teachers", { method: "POST", body: input });
}

export function updateTeacher(id: string, input: Partial<TeacherInput>): Promise<Teacher> {
  return apiFetch<Teacher>(`/api/teachers/${id}`, { method: "PATCH", body: input });
}

export function deleteTeacher(id: string): Promise<void> {
  return apiFetch<void>(`/api/teachers/${id}`, { method: "DELETE" });
}
