import type { ZodError } from "zod";

// Mengubah issue Zod menjadi map field -> pesan pertama, sesuai envelope error API.
export function zodFieldErrors(error: ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    fields[key] ??= issue.message;
  }
  return fields;
}
