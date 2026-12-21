import type { Student, StudentInput } from "@sekolahku/shared";
import { apiFetch } from "../../lib/api-client";

export function listStudents(): Promise<Student[]> {
  return apiFetch<Student[]>("/api/students");
}

export function createStudent(input: StudentInput): Promise<Student> {
  return apiFetch<Student>("/api/students", { method: "POST", body: input });
}

export function updateStudent(
  id: string,
  input: Partial<StudentInput>,
): Promise<Student> {
  return apiFetch<Student>(`/api/students/${id}`, {
    method: "PATCH",
    body: input,
  });
}

export function deleteStudent(id: string): Promise<void> {
  return apiFetch<void>(`/api/students/${id}`, { method: "DELETE" });
}
