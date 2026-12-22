import type { PagedList, Student, StudentInput, StudentStats } from "@sekolahku/shared";
import { apiFetch } from "../../lib/api-client";

export type ListStudentsParams = {
  page?: number;
  pageSize?: number;
  search?: string;
};

export function listStudents(params: ListStudentsParams = {}): Promise<PagedList<Student>> {
  return apiFetch<PagedList<Student>>("/api/students", { query: params as Record<string, string | number | undefined> });
}

// Ambil semua halaman untuk dropdown (kontrak: opsi tidak boleh hanya halaman pertama).
export async function listAllStudents(): Promise<Student[]> {
  const first = await listStudents({ page: 1, pageSize: 100 });
  const rows = [...first.data];
  for (let page = 2; page <= first.meta.totalPages; page += 1) {
    const next = await listStudents({ page, pageSize: 100 });
    rows.push(...next.data);
  }
  return rows;
}

export function getStudentStats(): Promise<StudentStats> {
  return apiFetch<StudentStats>("/api/students/stats");
}

export function createStudent(input: StudentInput): Promise<Student> {
  return apiFetch<Student>("/api/students", { method: "POST", body: input });
}

export function updateStudent(id: string, input: Partial<StudentInput>): Promise<Student> {
  return apiFetch<Student>(`/api/students/${id}`, { method: "PATCH", body: input });
}

export function deleteStudent(id: string): Promise<void> {
  return apiFetch<void>(`/api/students/${id}`, { method: "DELETE" });
}
