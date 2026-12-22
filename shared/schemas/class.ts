import { z } from "zod";
import { classRefSchema, teacherRefSchema } from "./refs.js";

export const schoolClassSchema = classRefSchema.extend({
  major: z.string(),
  homeroomTeacher: teacherRefSchema,
  teachers: z.array(teacherRefSchema),
  activeStudentCount: z.number().int().nonnegative(),
});
export type SchoolClass = z.infer<typeof schoolClassSchema>;

export const classInputSchema = z.object({
  name: z.string().min(1, "Nama kelas wajib diisi"),
  major: z.string().min(1, "Jurusan wajib diisi"),
  homeroomTeacherId: z.string().min(1, "Wali kelas wajib dipilih"),
  teacherIds: z.array(z.string()),
});
export type ClassInput = z.infer<typeof classInputSchema>;

export const createClassSchema = classInputSchema;
export const updateClassSchema = classInputSchema.partial();
