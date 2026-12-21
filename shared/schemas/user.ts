import { z } from "zod";

export const roleSchema = z.enum(["ADMIN", "GURU"]);
export type Role = z.infer<typeof roleSchema>;

export const userSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  role: roleSchema,
  teacherId: z.string().nullable(),
});
export type User = z.infer<typeof userSchema>;
