import type { Request, Response } from "express";
import { AppError } from "../lib/app-error.js";
import { sendData } from "../lib/http.js";
import * as reportService from "../services/report-service.js";

function requireUser(req: Request) {
  if (!req.user) throw new AppError(401, "Belum masuk");
  return req.user;
}

export async function studentsByClass(req: Request, res: Response): Promise<void> {
  sendData(res, await reportService.studentsByClass(requireUser(req)));
}
export async function teachersByClass(req: Request, res: Response): Promise<void> {
  sendData(res, await reportService.teachersByClass(requireUser(req)));
}
export async function homeroom(req: Request, res: Response): Promise<void> {
  sendData(res, await reportService.homeroom(requireUser(req)));
}
