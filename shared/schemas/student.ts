import { z } from "zod";
import { classRefSchema } from "./refs.js";

export const genderSchema = z.enum(["MALE", "FEMALE"]);
export type Gender = z.infer<typeof genderSchema>;

export const studentStatusSchema = z.enum(["ACTIVE", "INACTIVE"]);
export type StudentStatus = z.infer<typeof studentStatusSchema>;

export const studentSchema = z.object({
  id: z.string(),
  nis: z.string(),
  name: z.string(),
  gender: genderSchema,
  entryYear: z.number().int(),
  exitYear: z.number().int().nullable(),
  status: studentStatusSchema,
  class: classRefSchema.nullable(),
});
export type Student = z.infer<typeof studentSchema>;

// Base tanpa refine agar server bisa memakai .partial() untuk PATCH.
export const studentInputBaseSchema = z.object({
  nis: z.string().min(1, "NIS wajib diisi"),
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
  status: studentStatusSchema,
  classId: z.string().nullable(),
});

export const studentInputSchema = studentInputBaseSchema.superRefine(
  (value, ctx) => {
    if (value.status === "ACTIVE" && !value.classId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["classId"],
        message: "Kelas wajib dipilih untuk siswa aktif",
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
    if (
      value.exitYear !== undefined &&
      value.exitYear !== null &&
      value.status === "ACTIVE"
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["status"],
        message: "Siswa dengan tahun keluar harus berstatus nonaktif",
      });
    }
  },
);
export type StudentInput = z.infer<typeof studentInputSchema>;

export const createStudentSchema = studentInputSchema;
export const updateStudentSchema = studentInputBaseSchema.partial().superRefine((value, ctx) => {
  const { exitYear, entryYear, status, classId } = value;
  if (exitYear !== undefined && exitYear !== null && entryYear !== undefined && exitYear < entryYear) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["exitYear"], message: "Tahun keluar tidak boleh sebelum tahun masuk" });
  }
  if (exitYear !== undefined && exitYear !== null && status === "ACTIVE") {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["status"], message: "Status harus INACTIVE jika tahun keluar diisi" });
  }
  if (status === "ACTIVE" && classId === null) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["classId"], message: "Kelas wajib diisi untuk siswa aktif" });
  }
});
