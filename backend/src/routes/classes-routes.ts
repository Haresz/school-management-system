import { Router } from "express";
import { asyncHandler } from "../lib/async-handler.js";
import { authenticate } from "../middlewares/authenticate.js";
import { authorize } from "../middlewares/authorize.js";
import * as classesController from "../controllers/classes-controller.js";

export const classesRoutes = Router();

classesRoutes.use(asyncHandler(authenticate));

classesRoutes.get("/", asyncHandler(classesController.list));
classesRoutes.get("/stats", asyncHandler(classesController.stats));
classesRoutes.get("/:id", asyncHandler(classesController.getById));
classesRoutes.post("/", authorize("ADMIN"), asyncHandler(classesController.create));
classesRoutes.patch("/:id", authorize("ADMIN"), asyncHandler(classesController.update));
classesRoutes.delete("/:id", authorize("ADMIN"), asyncHandler(classesController.remove));
