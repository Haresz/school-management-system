import { Router } from "express";
import { asyncHandler } from "../lib/async-handler.js";
import { authenticate } from "../middlewares/authenticate.js";
import * as authController from "../controllers/auth-controller.js";

export const authRoutes = Router();

authRoutes.post("/login", asyncHandler(authController.login));
authRoutes.post("/logout", asyncHandler(authController.logout));
authRoutes.get("/me", asyncHandler(authenticate), asyncHandler(authController.me));
