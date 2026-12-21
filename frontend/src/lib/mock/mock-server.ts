import { loginSchema } from "@sekolahku/shared";
import { zodFieldErrors } from "../validation";
import { db, toUser } from "./mock-data";
import { handleClasses } from "./mock-classes";
import { handleReports } from "./mock-reports";
import { handleStudents } from "./mock-students";
import { handleTeachers } from "./mock-teachers";
import { fail, ok, type MockResponse } from "./mock-utils";

export type { MockResponse } from "./mock-utils";

// Sesi mock disimpan di memori modul; refresh browser berarti sesi hilang.
let sessionUserId: string | null = null;

export function handleMockRequest(
  path: string,
  method: string,
  body?: unknown,
): MockResponse {
  if (path === "/api/auth/login" && method === "POST") {
    return handleLogin(body);
  }

  const account = db.users.find((u) => u.id === sessionUserId);
  if (!account) {
    return fail(401, "Belum masuk");
  }

  if (path === "/api/auth/logout" && method === "POST") {
    sessionUserId = null;
    return { status: 204 };
  }
  if (path === "/api/auth/me" && method === "GET") {
    return ok(toUser(account));
  }

  const segments = path.split("/").filter(Boolean);
  const resource = segments[1];
  const id = segments[2];
  switch (resource) {
    case "students":
      return handleStudents(method, id, body, account);
    case "teachers":
      return handleTeachers(method, id, body, account);
    case "classes":
      return handleClasses(method, id, body, account);
    case "reports":
      return handleReports(method, id, account);
    default:
      return fail(404, "Tidak ditemukan");
  }
}

function handleLogin(body: unknown): MockResponse {
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return fail(400, "Periksa kembali isian Anda", zodFieldErrors(parsed.error));
  }
  const account = db.users.find(
    (entry) => entry.email === parsed.data.email,
  );
  if (!account || account.password !== parsed.data.password) {
    return fail(401, "Email atau password salah");
  }
  sessionUserId = account.id;
  return ok(toUser(account));
}
