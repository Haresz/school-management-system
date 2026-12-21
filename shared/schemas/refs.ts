import { z } from "zod";

export const teacherRefSchema = z.object({
  id: z.string(),
  nip: z.string(),
  name: z.string(),
});
export type TeacherRef = z.infer<typeof teacherRefSchema>;

export const classRefSchema = z.object({
  id: z.string(),
  name: z.string(),
});
export type ClassRef = z.infer<typeof classRefSchema>;
