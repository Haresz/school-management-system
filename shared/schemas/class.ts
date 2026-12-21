import { z } from "zod";
import { classRefSchema, teacherRefSchema } from "./refs";

export const schoolClassSchema = classRefSchema.extend({
  homeroomTeacher: teacherRefSchema,
  teachers: z.array(teacherRefSchema),
  activeStudentCount: z.number().int().nonnegative(),
});
export type SchoolClass = z.infer<typeof schoolClassSchema>;

export const classInputSchema = z.object({
  name: z.string().min(1, "Nama kelas wajib dipilih"),
  homeroomTeacherId: z.string().min(1, "Wali kelas wajib dipilih"),
  teacherIds: z.array(z.string()),
});
export type ClassInput = z.infer<typeof classInputSchema>;
