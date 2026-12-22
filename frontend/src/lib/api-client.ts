import { handleMockRequest } from "./mock/mock-server";

export class ApiError extends Error {
  readonly status: number;
  readonly fields?: Record<string, string>;

  constructor(
    status: number,
    message: string,
    fields?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fields = fields;
  }
}

export type UnauthorizedListener = () => void;

// Pesan siap-tampil untuk state error di halaman (400/409 memakai pesan server).
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 403) {
      return "Tidak punya akses";
    }
    if (error.status === 404) {
      return "Data tidak ditemukan";
    }
    return error.message;
  }
  return "Terjadi kesalahan. Coba lagi nanti.";
}

let unauthorizedListener: UnauthorizedListener | null = null;

// AuthProvider mendaftarkan listener agar 401 di luar login mengosongkan
// sesi; route guard kemudian mengarahkan ke /login.
export function setUnauthorizedListener(
  listener: UnauthorizedListener,
): void {
  unauthorizedListener = listener;
}

export type ApiRequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | undefined>;
};

const useMock = import.meta.env.VITE_USE_MOCK === "true";

function buildPath(
  path: string,
  query?: Record<string, string | number | undefined>,
): string {
  if (!query) {
    return path;
  }
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== "") {
      params.set(key, String(value));
    }
  }
  const qs = params.toString();
  return qs ? `${path}?${qs}` : path;
}

export async function apiFetch<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const fullPath = buildPath(path, options.query);

  if (useMock) {
    const response = handleMockRequest(
      fullPath,
      options.method ?? "GET",
      options.body,
    );
    return unwrap<T>(path, response.status, response.body);
  }

  let response: Response;
  try {
    response = await fetch(fullPath, {
      method: options.method ?? "GET",
      credentials: "same-origin",
      headers:
        options.body === undefined
          ? undefined
          : { "Content-Type": "application/json" },
      body:
        options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new ApiError(0, "Tidak dapat terhubung ke server. Coba lagi nanti.");
  }

  const text = await response.text();
  let body: unknown;
  try {
    body = text.length > 0 ? (JSON.parse(text) as unknown) : undefined;
  } catch {
    throw new ApiError(response.status, "Respons server tidak valid.");
  }

  return unwrap<T>(path, response.status, body);
}

function unwrap<T>(path: string, status: number, body: unknown): T {
  if (status === 401 && path !== "/api/auth/login") {
    unauthorizedListener?.();
  }

  if (status === 204) {
    return undefined as T;
  }

  if (status >= 200 && status < 300) {
    // List endpoints return { data, meta }; others return { data }.
    const envelope = body as { data: T; meta?: unknown };
    if (envelope && typeof envelope === "object" && "meta" in envelope) {
      return { data: envelope.data, meta: envelope.meta } as T;
    }
    return envelope.data;
  }

  const errorBody = body as
    | { error?: { message?: string; fields?: Record<string, string> } }
    | undefined;
  throw new ApiError(
    status,
    errorBody?.error?.message ??
      "Terjadi kesalahan pada server. Coba lagi nanti.",
    errorBody?.error?.fields,
  );
}
