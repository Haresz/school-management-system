import { z } from "zod";

export const studentStatsSchema = z.object({
  active: z.number().int().nonnegative(),
  male: z.number().int().nonnegative(),
  female: z.number().int().nonnegative(),
});
export type StudentStats = z.infer<typeof studentStatsSchema>;

export const teacherStatsSchema = z.object({
  total: z.number().int().nonnegative(),
  male: z.number().int().nonnegative(),
  female: z.number().int().nonnegative(),
});
export type TeacherStats = z.infer<typeof teacherStatsSchema>;

export const classStatsSchema = z.object({
  total: z.number().int().nonnegative(),
  majors: z.number().int().nonnegative(),
});
export type ClassStats = z.infer<typeof classStatsSchema>;

export const yearlySummaryItemSchema = z.object({
  year: z.number().int(),
  studentsIn: z.number().int().nonnegative(),
  studentsOut: z.number().int().nonnegative(),
});
export type YearlySummaryItem = z.infer<typeof yearlySummaryItemSchema>;

export const dashboardSummarySchema = z.object({
  teachers: z.number().int().nonnegative(),
  students: z.number().int().nonnegative(),
  classes: z.number().int().nonnegative(),
  yearly: z.array(yearlySummaryItemSchema),
});
export type DashboardSummary = z.infer<typeof dashboardSummarySchema>;
