import type { Request, Response } from "express";
import { loginSchema } from "@sekolahku/shared";
import { AppError } from "../lib/app-error.js";
import { sendData, sendNoContent } from "../lib/http.js";
import {
  sessionCookieName,
  sessionCookieOptions,
  signSession,
} from "../lib/jwt.js";
import * as authService from "../services/auth-service.js";

export async function login(req: Request, res: Response): Promise<void> {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fields[key] ??= issue.message;
    }
    throw new AppError(400, "Periksa kembali isian Anda", fields);
  }

  const user = await authService.login(parsed.data.email, parsed.data.password);
  const token = await signSession({ sub: user.id, role: user.role });
  res.cookie(sessionCookieName(), token, sessionCookieOptions());
  sendData(res, user);
}

export async function logout(_req: Request, res: Response): Promise<void> {
  res.clearCookie(sessionCookieName(), sessionCookieOptions());
  sendNoContent(res);
}

export async function me(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    throw new AppError(401, "Belum masuk");
  }
  sendData(res, req.user);
}
