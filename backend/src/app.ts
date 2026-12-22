import cookieParser from "cookie-parser";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { AppError } from "./lib/app-error.js";
import { errorMiddleware } from "./middlewares/error-middleware.js";
import { apiRoutes } from "./routes/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDist = path.resolve(__dirname, "../../frontend/dist");

export function createApp() {
  const app = express();

  app.use(express.json());
  app.use(cookieParser());

  app.use("/api", apiRoutes);

  app.use("/api", (_req, _res, next) => {
    next(new AppError(404, "Endpoint tidak ditemukan"));
  });

  // Serve frontend build (production / real-API mode). SPA fallback must not catch /api.
  if (fs.existsSync(frontendDist)) {
    app.use(express.static(frontendDist));
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api")) {
        next(new AppError(404, "Endpoint tidak ditemukan"));
        return;
      }
      res.sendFile(path.join(frontendDist, "index.html"));
    });
  }

  app.use(errorMiddleware);

  return app;
}
