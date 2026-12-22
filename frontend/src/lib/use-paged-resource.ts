import { useCallback, useEffect, useRef, useState } from "react";
import type { PagedList } from "@sekolahku/shared";
import { getErrorMessage } from "./api-client";

export type PagedParams = {
  page: number;
  pageSize: number;
  search: string;
};

export type PagedResourceState<T> = {
  rows: T[];
  total: number;
  totalPages: number;
  page: number;
  pageSize: number;
  search: string;
  error: string | null;
  isLoading: boolean;
  setPage: (page: number) => void;
  setSearch: (value: string) => void;
  refetch: () => Promise<void>;
};

const DEFAULT_PAGE_SIZE = 10;
const DEBOUNCE_MS = 300;

export function usePagedResource<T>(
  fetcher: (params: PagedParams) => Promise<PagedList<T>>,
): PagedResourceState<T> {
  const [rows, setRows] = useState<T[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(DEFAULT_PAGE_SIZE);
  const [search, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const fetcherRef = useRef(fetcher);

  useEffect(() => {
    fetcherRef.current = fetcher;
  }, [fetcher]);

  // Debounce pencarian 300 ms dan reset ke halaman 1.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [search]);

  const refetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await fetcherRef.current({
        page,
        pageSize,
        search: debouncedSearch,
      });
      // Halaman terakhir kosong (mis. setelah hapus): mundur ke halaman valid.
      if (result.data.length === 0 && result.meta.total > 0 && page > 1) {
        const lastPage = result.meta.totalPages > 0 ? result.meta.totalPages : 1;
        setPage(lastPage);
        return;
      }
      setRows(result.data);
      setTotal(result.meta.total);
      setTotalPages(result.meta.totalPages);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [page, pageSize, debouncedSearch]);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  const setSearch = useCallback((value: string) => {
    setSearchInput(value);
  }, []);

  return {
    rows,
    total,
    totalPages,
    page,
    pageSize,
    search,
    error,
    isLoading,
    setPage,
    setSearch,
    refetch,
  };
}
