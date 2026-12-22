import type { Request, Response } from "express";
import { AppError } from "../lib/app-error.js";
import { sendData } from "../lib/http.js";
import * as statsService from "../services/stats-service.js";

function requireUser(req: Request) {
  if (!req.user) throw new AppError(401, "Belum masuk");
  return req.user;
}

export async function studentStats(req: Request, res: Response): Promise<void> {
  sendData(res, await statsService.studentStats(requireUser(req)));
}
export async function teacherStats(req: Request, res: Response): Promise<void> {
  sendData(res, await statsService.teacherStats(requireUser(req)));
}
export async function classStats(req: Request, res: Response): Promise<void> {
  sendData(res, await statsService.classStats(requireUser(req)));
}
export async function dashboardSummary(req: Request, res: Response): Promise<void> {
  sendData(res, await statsService.dashboardSummary(requireUser(req)));
}
