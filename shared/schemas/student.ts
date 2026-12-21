import { z } from "zod";
import { classRefSchema } from "./refs";

export const studentStatusSchema = z.enum(["ACTIVE", "INACTIVE"]);
export type StudentStatus = z.infer<typeof studentStatusSchema>;

export const studentSchema = z.object({
  id: z.string(),
  nis: z.string(),
  name: z.string(),
  status: studentStatusSchema,
  class: classRefSchema.nullable(),
});
export type Student = z.infer<typeof studentSchema>;

export const studentInputSchema = z
  .object({
    nis: z.string().min(1, "NIS wajib diisi"),
    name: z.string().min(1, "Nama wajib diisi"),
    status: studentStatusSchema,
    classId: z.string().nullable(),
  })
  .superRefine((value, ctx) => {
    if (value.status === "ACTIVE" && !value.classId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["classId"],
        message: "Kelas wajib dipilih untuk siswa aktif",
      });
    }
  });
export type StudentInput = z.infer<typeof studentInputSchema>;
