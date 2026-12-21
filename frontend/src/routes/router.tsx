import { createBrowserRouter, Navigate } from "react-router";
import { AppLayout } from "../components/layout/app-layout";
import { ClassesPage } from "../pages/classes-page";
import { DashboardPage } from "../pages/dashboard-page";
import { LoginPage } from "../pages/login-page";
import { ReportsPage } from "../pages/reports-page";
import { StudentsPage } from "../pages/students-page";
import { TeachersPage } from "../pages/teachers-page";
import { RequireAuth } from "./require-auth";

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: "/dashboard", element: <DashboardPage /> },
          { path: "/students", element: <StudentsPage /> },
          { path: "/teachers", element: <TeachersPage /> },
          { path: "/classes", element: <ClassesPage /> },
          { path: "/reports", element: <ReportsPage /> },
        ],
      },
      { path: "/", element: <Navigate to="/dashboard" replace /> },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
]);
