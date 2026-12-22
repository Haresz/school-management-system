export type ParsedPagination = { page: number; pageSize: number; search: string | null };

export function parsePagination(query: Record<string, unknown>): ParsedPagination {
  const rawPage = Number(query.page ?? 1);
  const rawSize = Number(query.pageSize ?? 10);
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const sizeBase = Number.isFinite(rawSize) && rawSize >= 1 ? Math.floor(rawSize) : 10;
  const pageSize = Math.min(100, sizeBase);
  const searchRaw = typeof query.search === "string" ? query.search.trim() : "";
  const search = searchRaw ? searchRaw : null;
  return { page, pageSize, search };
}
