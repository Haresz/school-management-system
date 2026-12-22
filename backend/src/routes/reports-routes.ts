import { Router } from "express";
import { asyncHandler } from "../lib/async-handler.js";
import { authenticate } from "../middlewares/authenticate.js";
import * as reportsController from "../controllers/reports-controller.js";

export const reportsRoutes = Router();
reportsRoutes.use(asyncHandler(authenticate));
reportsRoutes.get("/students-by-class", asyncHandler(reportsController.studentsByClass));
reportsRoutes.get("/teachers-by-class", asyncHandler(reportsController.teachersByClass));
reportsRoutes.get("/homeroom", asyncHandler(reportsController.homeroom));
