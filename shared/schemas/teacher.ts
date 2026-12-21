import { z } from "zod";
import { classRefSchema, teacherRefSchema } from "./refs";

export const teacherSchema = teacherRefSchema.extend({
  email: z.string().email().nullable(),
  classes: z.array(classRefSchema),
  homeroomOf: z.array(classRefSchema),
});
export type Teacher = z.infer<typeof teacherSchema>;

// Base tanpa refine agar server bisa memakai .partial() untuk PATCH.
export const teacherInputBaseSchema = z.object({
  nip: z.string().min(1, "NIP wajib diisi"),
  name: z.string().min(1, "Nama wajib diisi"),
  email: z.string().email("Email tidak valid").optional(),
  password: z.string().min(8, "Password minimal 8 karakter").optional(),
});

export const teacherInputSchema = teacherInputBaseSchema.superRefine(
  (value, ctx) => {
    if ((value.email === undefined) !== (value.password === undefined)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["password"],
        message: "Email dan password harus diisi bersama",
      });
    }
  },
);
export type TeacherInput = z.infer<typeof teacherInputSchema>;
