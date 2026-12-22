import type { Request, Response } from "express";
import { createStudentSchema, updateStudentSchema } from "@sekolahku/shared";
import { AppError } from "../lib/app-error.js";
import { parsePagination } from "../lib/pagination.js";
import { sendData, sendNoContent } from "../lib/http.js";
import * as studentService from "../services/student-service.js";

function requireUser(req: Request) {
  if (!req.user) throw new AppError(401, "Belum masuk");
  return req.user;
}

function validationError(issues: { path: PropertyKey[]; message: string }[]): AppError {
  const fields: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "form");
    fields[key] ??= issue.message;
  }
  return new AppError(400, "Periksa kembali isian Anda", fields);
}

export async function list(req: Request, res: Response): Promise<void> {
  const user = requireUser(req);
  const { page, pageSize, search } = parsePagination(req.query as Record<string, unknown>);
  const result = await studentService.list(user, page, pageSize, search);
  res.status(200).json({ data: result.rows, meta: result.meta });
}

export async function getById(req: Request, res: Response): Promise<void> {
  const user = requireUser(req);
  const student = await studentService.getById(user, String(req.params.id));
  sendData(res, student);
}

export async function create(req: Request, res: Response): Promise<void> {
  const parsed = createStudentSchema.safeParse(req.body);
  if (!parsed.success) throw validationError(parsed.error.issues);
  const student = await studentService.create(parsed.data);
  sendData(res, student, 201);
}

export async function update(req: Request, res: Response): Promise<void> {
  const parsed = updateStudentSchema.safeParse(req.body);
  if (!parsed.success) throw validationError(parsed.error.issues);
  const student = await studentService.update(String(req.params.id), parsed.data);
  sendData(res, student);
}

export async function remove(req: Request, res: Response): Promise<void> {
  await studentService.remove(String(req.params.id));
  sendNoContent(res);
}

export async function stats(req: Request, res: Response): Promise<void> {
  sendData(res, await (await import("../services/stats-service.js")).studentStats(requireUser(req)));
}
