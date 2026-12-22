import type { AuthUser } from "../repositories/user-repository.js";
import { findClassIdsForTeacher } from "../repositories/scope-repository.js";
import * as reportRepo from "../repositories/report-repository.js";

function isAdmin(user: AuthUser): boolean { return user.role === "ADMIN"; }
async function resolveScope(user: AuthUser): Promise<string[] | null> {
  if (isAdmin(user)) return null;
  if (!user.teacherId) return [];
  return findClassIdsForTeacher(user.teacherId);
}

export async function studentsByClass(user: AuthUser) {
  return reportRepo.getStudentsByClass(await resolveScope(user));
}
export async function teachersByClass(user: AuthUser) {
  return reportRepo.getTeachersByClass(await resolveScope(user));
}
export async function homeroom(user: AuthUser) {
  return reportRepo.getHomeroomReport(await resolveScope(user));
}
