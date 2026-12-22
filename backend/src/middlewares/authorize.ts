import type { NextFunction, Request, Response } from "express";
import type { Role } from "@sekolahku/shared";
import { AppError } from "../lib/app-error.js";

export function authorize(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const user = req.user;
    if (!user || !roles.includes(user.role)) {
      next(new AppError(403, "Tidak punya akses"));
      return;
    }
    next();
  };
}
