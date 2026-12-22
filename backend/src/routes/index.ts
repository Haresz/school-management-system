import { Router } from "express";
import { authRoutes } from "./auth-routes.js";
import { classesRoutes } from "./classes-routes.js";
import { dashboardRoutes } from "./dashboard-routes.js";
import { reportsRoutes } from "./reports-routes.js";
import { studentsRoutes } from "./students-routes.js";
import { teachersRoutes } from "./teachers-routes.js";

export const apiRoutes = Router();

apiRoutes.use("/auth", authRoutes);
apiRoutes.use("/teachers", teachersRoutes);
apiRoutes.use("/classes", classesRoutes);
apiRoutes.use("/students", studentsRoutes);
apiRoutes.use("/reports", reportsRoutes);
apiRoutes.use("/dashboard", dashboardRoutes);
