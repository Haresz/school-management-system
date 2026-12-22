import type { Request, Response } from "express";
import { createClassSchema, updateClassSchema } from "@sekolahku/shared";
import { AppError } from "../lib/app-error.js";
import { parsePagination } from "../lib/pagination.js";
import { sendData, sendNoContent } from "../lib/http.js";
import * as classService from "../services/class-service.js";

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
  const result = await classService.list(user, page, pageSize, search);
  res.status(200).json({ data: result.rows, meta: result.meta });
}

export async function getById(req: Request, res: Response): Promise<void> {
  const user = requireUser(req);
  const schoolClass = await classService.getById(user, String(req.params.id));
  sendData(res, schoolClass);
}

export async function create(req: Request, res: Response): Promise<void> {
  const parsed = createClassSchema.safeParse(req.body);
  if (!parsed.success) throw validationError(parsed.error.issues);
  const schoolClass = await classService.create(parsed.data);
  sendData(res, schoolClass, 201);
}

export async function update(req: Request, res: Response): Promise<void> {
  const parsed = updateClassSchema.safeParse(req.body);
  if (!parsed.success) throw validationError(parsed.error.issues);
  const schoolClass = await classService.update(String(req.params.id), parsed.data);
  sendData(res, schoolClass);
}

export async function remove(req: Request, res: Response): Promise<void> {
  await classService.remove(String(req.params.id));
  sendNoContent(res);
}

export async function stats(req: Request, res: Response): Promise<void> {
  sendData(res, await (await import("../services/stats-service.js")).classStats(requireUser(req)));
}
