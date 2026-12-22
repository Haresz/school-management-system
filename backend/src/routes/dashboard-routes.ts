import { Router } from "express";
import { asyncHandler } from "../lib/async-handler.js";
import { authenticate } from "../middlewares/authenticate.js";
import * as statsController from "../controllers/stats-controller.js";

export const dashboardRoutes = Router();
dashboardRoutes.use(asyncHandler(authenticate));
dashboardRoutes.get("/summary", asyncHandler(statsController.dashboardSummary));
