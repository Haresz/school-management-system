import type { ClassInput, SchoolClass } from "@sekolahku/shared";
import { apiFetch } from "../../lib/api-client";

export function listClasses(): Promise<SchoolClass[]> {
  return apiFetch<SchoolClass[]>("/api/classes");
}

export function createClass(input: ClassInput): Promise<SchoolClass> {
  return apiFetch<SchoolClass>("/api/classes", { method: "POST", body: input });
}

export function updateClass(
  id: string,
  input: Partial<ClassInput>,
): Promise<SchoolClass> {
  return apiFetch<SchoolClass>(`/api/classes/${id}`, {
    method: "PATCH",
    body: input,
  });
}

export function deleteClass(id: string): Promise<void> {
  return apiFetch<void>(`/api/classes/${id}`, { method: "DELETE" });
}
