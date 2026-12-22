import { z } from "zod";
import { classRefSchema, teacherRefSchema } from "./refs.js";
import { genderSchema } from "./student.js";

export const teacherSchema = teacherRefSchema.extend({
  gender: genderSchema,
  entryYear: z.number().int(),
  exitYear: z.number().int().nullable(),
  email: z.string().email().nullable(),
  classes: z.array(classRefSchema),
  homeroomOf: z.array(classRefSchema),
});
export type Teacher = z.infer<typeof teacherSchema>;

// Base tanpa refine agar server bisa memakai .partial() untuk PATCH.
export const teacherInputBaseSchema = z.object({
  nip: z.string().min(1, "NIP wajib diisi"),
  name: z.string().min(1, "Nama wajib diisi"),
  gender: genderSchema,
  entryYear: z
    .number({ invalid_type_error: "Tahun masuk wajib diisi" })
    .int("Tahun masuk harus berupa angka")
    .min(1900, "Tahun masuk tidak valid")
    .max(2100, "Tahun masuk tidak valid"),
  exitYear: z
    .number({ invalid_type_error: "Tahun keluar harus berupa angka" })
    .int("Tahun keluar harus berupa angka")
    .min(1900, "Tahun keluar tidak valid")
    .max(2100, "Tahun keluar tidak valid")
    .nullable()
    .optional(),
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
    if (
      value.exitYear !== undefined &&
      value.exitYear !== null &&
      value.exitYear < value.entryYear
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["exitYear"],
        message: "Tahun keluar tidak boleh sebelum tahun masuk",
      });
    }
  },
);
export type TeacherInput = z.infer<typeof teacherInputSchema>;

export const createTeacherSchema = teacherInputSchema;
export const updateTeacherSchema = teacherInputBaseSchema.partial().superRefine((value, ctx) => {
  const { exitYear, entryYear, email, password } = value;
  if (exitYear !== undefined && exitYear !== null && entryYear !== undefined && exitYear < entryYear) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["exitYear"], message: "Tahun keluar tidak boleh sebelum tahun masuk" });
  }
  const hasEmail = typeof email === "string" && email.length > 0;
  const hasPassword = typeof password === "string" && password.length > 0;
  if (hasEmail !== hasPassword) {
    if (!hasEmail) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["email"], message: "Email wajib diisi jika password diisi" });
    if (!hasPassword) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["password"], message: "Password wajib diisi jika email diisi" });
  }
});
