import { Router } from "express";
import { asyncHandler } from "../lib/async-handler.js";
import { authenticate } from "../middlewares/authenticate.js";
import { authorize } from "../middlewares/authorize.js";
import * as studentsController from "../controllers/students-controller.js";

export const studentsRoutes = Router();

studentsRoutes.use(asyncHandler(authenticate));

studentsRoutes.get("/", asyncHandler(studentsController.list));
studentsRoutes.get("/stats", asyncHandler(studentsController.stats));
studentsRoutes.get("/:id", asyncHandler(studentsController.getById));
studentsRoutes.post("/", authorize("ADMIN"), asyncHandler(studentsController.create));
studentsRoutes.patch("/:id", authorize("ADMIN"), asyncHandler(studentsController.update));
studentsRoutes.delete("/:id", authorize("ADMIN"), asyncHandler(studentsController.remove));
