import type { ClassInput, ClassStats, PagedList, SchoolClass } from "@sekolahku/shared";
import { apiFetch } from "../../lib/api-client";

export type ListClassesParams = {
  page?: number;
  pageSize?: number;
  search?: string;
};

export function listClasses(params: ListClassesParams = {}): Promise<PagedList<SchoolClass>> {
  return apiFetch<PagedList<SchoolClass>>("/api/classes", { query: params as Record<string, string | number | undefined> });
}

export async function listAllClasses(): Promise<SchoolClass[]> {
  const first = await listClasses({ page: 1, pageSize: 100 });
  const rows = [...first.data];
  for (let page = 2; page <= first.meta.totalPages; page += 1) {
    const next = await listClasses({ page, pageSize: 100 });
    rows.push(...next.data);
  }
  return rows;
}

export function getClassStats(): Promise<ClassStats> {
  return apiFetch<ClassStats>("/api/classes/stats");
}

export function createClass(input: ClassInput): Promise<SchoolClass> {
  return apiFetch<SchoolClass>("/api/classes", { method: "POST", body: input });
}

export function updateClass(id: string, input: Partial<ClassInput>): Promise<SchoolClass> {
  return apiFetch<SchoolClass>(`/api/classes/${id}`, { method: "PATCH", body: input });
}

export function deleteClass(id: string): Promise<void> {
  return apiFetch<void>(`/api/classes/${id}`, { method: "DELETE" });
}
