import { loginSchema } from "@sekolahku/shared";
import type { ZodError } from "zod";
import { db } from "./mock-data";

export type MockResponse = {
  status: number;
  body?: unknown;
};

// Sesi mock disimpan di memori modul; refresh browser berarti sesi hilang.
let sessionUserId: string | null = null;

export function handleMockRequest(
  path: string,
  method: string,
  body?: unknown,
): MockResponse {
  switch (`${method} ${path}`) {
    case "POST /api/auth/login":
      return handleLogin(body);
    case "POST /api/auth/logout":
      sessionUserId = null;
      return { status: 204 };
    case "GET /api/auth/me":
      return handleMe();
    default:
      return mockError(404, "Tidak ditemukan");
  }
}

function handleLogin(body: unknown): MockResponse {
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return mockError(
      400,
      "Periksa kembali isian Anda",
      flattenIssues(parsed.error),
    );
  }

  const account = db.users.find(
    (entry) => entry.user.email === parsed.data.email,
  );
  if (!account || account.password !== parsed.data.password) {
    return mockError(401, "Email atau password salah");
  }

  sessionUserId = account.user.id;
  return { status: 200, body: { data: account.user } };
}

function handleMe(): MockResponse {
  const account = db.users.find((entry) => entry.user.id === sessionUserId);
  if (!account) {
    return mockError(401, "Sesi tidak ditemukan");
  }
  return { status: 200, body: { data: account.user } };
}

function mockError(
  status: number,
  message: string,
  fields?: Record<string, string>,
): MockResponse {
  return { status, body: { error: { message, fields } } };
}

function flattenIssues(error: ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    fields[key] ??= issue.message;
  }
  return fields;
}
