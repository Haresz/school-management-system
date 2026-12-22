import { Router } from "express";
import { asyncHandler } from "../lib/async-handler.js";
import { authenticate } from "../middlewares/authenticate.js";
import { authorize } from "../middlewares/authorize.js";
import * as teachersController from "../controllers/teachers-controller.js";

export const teachersRoutes = Router();

teachersRoutes.use(asyncHandler(authenticate));

teachersRoutes.get("/", asyncHandler(teachersController.list));
teachersRoutes.get("/stats", asyncHandler(teachersController.stats));
teachersRoutes.get("/:id", asyncHandler(teachersController.getById));
teachersRoutes.post("/", authorize("ADMIN"), asyncHandler(teachersController.create));
teachersRoutes.patch("/:id", authorize("ADMIN"), asyncHandler(teachersController.update));
teachersRoutes.delete("/:id", authorize("ADMIN"), asyncHandler(teachersController.remove));
