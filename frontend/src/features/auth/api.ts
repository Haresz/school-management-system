import type { LoginInput, User } from "@sekolahku/shared";
import { apiFetch } from "../../lib/api-client";

export function login(input: LoginInput): Promise<User> {
  return apiFetch<User>("/api/auth/login", { method: "POST", body: input });
}

export function logout(): Promise<void> {
  return apiFetch<void>("/api/auth/logout", { method: "POST" });
}

export function me(): Promise<User> {
  return apiFetch<User>("/api/auth/me");
}
