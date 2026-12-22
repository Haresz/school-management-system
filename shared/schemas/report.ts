import { z } from "zod";
import { classRefSchema, teacherRefSchema } from "./refs.js";

export const reportStudentSchema = z.object({
  id: z.string(),
  nis: z.string(),
  name: z.string(),
});
export type ReportStudent = z.infer<typeof reportStudentSchema>;

export const studentsByClassItemSchema = z.object({
  class: classRefSchema,
  students: z.array(reportStudentSchema),
});
export type StudentsByClassItem = z.infer<typeof studentsByClassItemSchema>;

export const teachersByClassItemSchema = z.object({
  class: classRefSchema,
  teachers: z.array(teacherRefSchema.extend({ isHomeroom: z.boolean() })),
});
export type TeachersByClassItem = z.infer<typeof teachersByClassItemSchema>;

export const homeroomReportItemSchema = z.object({
  class: classRefSchema,
  homeroomTeacher: teacherRefSchema,
  students: z.array(reportStudentSchema),
});
export type HomeroomReportItem = z.infer<typeof homeroomReportItemSchema>;
