import type { ReactNode } from "react";
import type { ResourceState } from "../../lib/use-resource";
import { EmptyState } from "./empty-state";
import { ErrorState } from "./error-state";

type ResourceViewProps<T> = {
  resource: ResourceState<T[]>;
  emptyTitle: string;
  emptyDescription?: string;
  children: (rows: T[]) => ReactNode;
};

// Pola loading/error/empty/data yang sama untuk semua tampilan laporan.
export function ResourceView<T>({
  resource,
  emptyTitle,
  emptyDescription,
  children,
}: ResourceViewProps<T>) {
  if (resource.isLoading && resource.data === null) {
    return <p className="text-sm text-muted">Memuat…</p>;
  }
  if (resource.error && resource.data === null) {
    return (
      <ErrorState
        message={resource.error}
        onRetry={() => void resource.refetch()}
      />
    );
  }
  const rows = resource.data ?? [];
  if (rows.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }
  return <>{children(rows)}</>;
}
