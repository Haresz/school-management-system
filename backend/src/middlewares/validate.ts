import type { NextFunction, Request, Response } from "express";
import type { ZodTypeAny } from "zod";
import { AppError } from "../lib/app-error.js";

type RequestPart = "body" | "params" | "query";

export function validate(schema: ZodTypeAny, part: RequestPart = "body") {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req[part]);
    if (!parsed.success) {
      const fields: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        fields[key] ??= issue.message;
      }
      next(new AppError(400, "Periksa kembali isian Anda", fields));
      return;
    }
    (req as Request & Record<string, unknown>)[part] = parsed.data;
    next();
  };
}
