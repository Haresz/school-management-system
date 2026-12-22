export type MockResponse = {
  status: number;
  body?: unknown;
};

export function ok(data: unknown, status = 200): MockResponse {
  return { status, body: { data } };
}

export function okList<T>(
  data: T[],
  meta: { page: number; pageSize: number; total: number; totalPages: number },
): MockResponse {
  return { status: 200, body: { data, meta } };
}

export function fail(
  status: number,
  message: string,
  fields?: Record<string, string>,
): MockResponse {
  return { status, body: { error: { message, fields } } };
}

export function parseQuery(urlPath: string): {
  path: string;
  query: URLSearchParams;
} {
  const [path, qs] = urlPath.split("?");
  return { path, query: new URLSearchParams(qs ?? "") };
}

export function parsePagination(query: URLSearchParams): {
  page: number;
  pageSize: number;
} {
  const rawPage = Number(query.get("page") ?? "1");
  const rawSize = Number(query.get("pageSize") ?? "10");
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  let pageSize = Number.isFinite(rawSize) && rawSize >= 1 ? Math.floor(rawSize) : 10;
  if (pageSize > 100) {
    pageSize = 100;
  }
  return { page, pageSize };
}

export function paginate<T>(
  rows: T[],
  page: number,
  pageSize: number,
): { data: T[]; meta: { page: number; pageSize: number; total: number; totalPages: number } } {
  const total = rows.length;
  const totalPages = total === 0 ? 0 : Math.ceil(total / pageSize);
  const start = (page - 1) * pageSize;
  const data = start < total ? rows.slice(start, start + pageSize) : [];
  return { data, meta: { page, pageSize, total, totalPages } };
}

export function matchesSearch(
  haystack: Array<string | null | undefined>,
  search: string | undefined,
): boolean {
  if (!search) {
    return true;
  }
  const needle = search.toLowerCase();
  return haystack.some((value) => (value ?? "").toLowerCase().includes(needle));
}
