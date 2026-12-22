import cookieParser from "cookie-parser";
import express from "express";
import { AppError } from "./lib/app-error.js";
import { errorMiddleware } from "./middlewares/error-middleware.js";
import { apiRoutes } from "./routes/index.js";

export function createApp() {
  const app = express();

  app.use(express.json());
  app.use(cookieParser());

  app.use("/api", apiRoutes);

  app.use("/api", (_req, _res, next) => {
    next(new AppError(404, "Endpoint tidak ditemukan"));
  });

  app.use(errorMiddleware);

  return app;
}
