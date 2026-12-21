import type { Teacher, TeacherInput } from "@sekolahku/shared";
import { apiFetch } from "../../lib/api-client";

export function listTeachers(): Promise<Teacher[]> {
  return apiFetch<Teacher[]>("/api/teachers");
}

export function createTeacher(input: TeacherInput): Promise<Teacher> {
  return apiFetch<Teacher>("/api/teachers", { method: "POST", body: input });
}

export function updateTeacher(
  id: string,
  input: Partial<TeacherInput>,
): Promise<Teacher> {
  return apiFetch<Teacher>(`/api/teachers/${id}`, {
    method: "PATCH",
    body: input,
  });
}

export function deleteTeacher(id: string): Promise<void> {
  return apiFetch<void>(`/api/teachers/${id}`, { method: "DELETE" });
}
