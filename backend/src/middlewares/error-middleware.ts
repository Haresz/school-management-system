import type { NextFunction, Request, Response } from "express";
import { AppError } from "../lib/app-error.js";

type PgError = Error & { code?: string; constraint?: string };

const constraintFieldMap: Record<string, string> = {
  students_nis_key: "nis",
  teachers_nip_key: "nip",
  users_email_key: "email",
  classes_name_key: "name",
  users_teacher_id_key: "teacherId",
};

export function errorMiddleware(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  void _next;

  if (err instanceof AppError) {
    res.status(err.status).json({
      error: { message: err.message, fields: err.fields },
    });
    return;
  }

  const pg = err as PgError;
  if (pg.code === "23505") {
    const field = pg.constraint ? constraintFieldMap[pg.constraint] : undefined;
    const message = duplicateMessage(field);
    res.status(409).json({
      error: { message, fields: field ? { [field]: message } : undefined },
    });
    return;
  }

  if (pg.code === "23503") {
    res.status(409).json({ error: { message: "Data terkait tidak valid" } });
    return;
  }

  if (pg.code === "23514" || pg.code === "22P02") {
    // 23514: CHECK violation, 22P02: invalid text representation (e.g. bad UUID) -> 400
    res.status(400).json({ error: { message: "Data tidak valid" } });
    return;
  }

  // Kesalahan tak terduga: jangan bocorkan detail.
  console.error("[error]", err instanceof Error ? err.message : "unknown error");
  res.status(500).json({ error: { message: "Terjadi kesalahan pada server" } });
}

function duplicateMessage(field: string | undefined): string {
  switch (field) {
    case "nis":
      return "NIS sudah digunakan";
    case "nip":
      return "NIP sudah digunakan";
    case "email":
      return "Email sudah digunakan";
    case "name":
      return "Nama kelas sudah digunakan";
    default:
      return "Data sudah digunakan";
  }
}
