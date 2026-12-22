import type { NextFunction, Request, Response } from "express";
import { AppError } from "../lib/app-error.js";
import { sessionCookieName, verifySession } from "../lib/jwt.js";
import { findUserById } from "../repositories/user-repository.js";

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  const token = req.cookies?.[sessionCookieName()] as string | undefined;
  if (!token) {
    next(new AppError(401, "Belum masuk"));
    return;
  }

  try {
    const payload = await verifySession(token);
    const user = await findUserById(payload.sub);
    if (!user) {
      next(new AppError(401, "Sesi tidak valid"));
      return;
    }
    req.user = user;
    next();
  } catch {
    next(new AppError(401, "Sesi tidak valid"));
  }
}
