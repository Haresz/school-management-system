import type { DashboardSummary } from "@sekolahku/shared";
import { apiFetch } from "../../lib/api-client";

export function getDashboardSummary(): Promise<DashboardSummary> {
  return apiFetch<DashboardSummary>("/api/dashboard/summary");
}
