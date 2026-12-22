import type { AuthUser } from "../repositories/user-repository.js";
import { findClassIdsForTeacher } from "../repositories/scope-repository.js";
import * as statsRepo from "../repositories/stats-repository.js";

function isAdmin(user: AuthUser): boolean { return user.role === "ADMIN"; }
async function resolveScope(user: AuthUser): Promise<string[] | null> {
  if (isAdmin(user)) return null;
  if (!user.teacherId) return [];
  return findClassIdsForTeacher(user.teacherId);
}

export async function studentStats(user: AuthUser) {
  return statsRepo.getStudentStats(await resolveScope(user));
}
export async function teacherStats(user: AuthUser) {
  return statsRepo.getTeacherStats(await resolveScope(user));
}
export async function classStats(user: AuthUser) {
  return statsRepo.getClassStats(await resolveScope(user));
}
export async function dashboardSummary(user: AuthUser) {
  return statsRepo.getDashboardSummary(await resolveScope(user));
}
