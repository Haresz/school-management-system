import type { Request, Response } from "express";
import { createTeacherSchema, updateTeacherSchema } from "@sekolahku/shared";
import { AppError } from "../lib/app-error.js";
import { parsePagination } from "../lib/pagination.js";
import { sendData, sendNoContent } from "../lib/http.js";
import * as teacherService from "../services/teacher-service.js";

function requireUser(req: Request) {
  if (!req.user) throw new AppError(401, "Belum masuk");
  return req.user;
}

export async function list(req: Request, res: Response): Promise<void> {
  const user = requireUser(req);
  const { page, pageSize, search } = parsePagination(req.query as Record<string, unknown>);
  const result = await teacherService.list(user, page, pageSize, search);
  res.status(200).json({ data: result.rows, meta: result.meta });
}

export async function getById(req: Request, res: Response): Promise<void> {
  const user = requireUser(req);
  const id = String(req.params.id);
  const teacher = await teacherService.getById(user, id);
  sendData(res, teacher);
}

export async function create(req: Request, res: Response): Promise<void> {
  const parsed = createTeacherSchema.safeParse(req.body);
  if (!parsed.success) throw validationError(parsed.error.issues);
  const teacher = await teacherService.create(parsed.data);
  sendData(res, teacher, 201);
}

export async function update(req: Request, res: Response): Promise<void> {
  const parsed = updateTeacherSchema.safeParse(req.body);
  if (!parsed.success) throw validationError(parsed.error.issues);
  const id = String(req.params.id);
  const teacher = await teacherService.update(id, parsed.data);
  sendData(res, teacher);
}

export async function remove(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  await teacherService.remove(id);
  sendNoContent(res);
}

function validationError(issues: { path: PropertyKey[]; message: string }[]): AppError {
  const fields: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "form");
    fields[key] ??= issue.message;
  }
  return new AppError(400, "Periksa kembali isian Anda", fields);
}

export async function stats(req: Request, res: Response): Promise<void> {
  sendData(res, await (await import("../services/stats-service.js")).teacherStats(requireUser(req)));
}
