import type { ReactNode } from "react";

type EmptyStateProps = {
  title: string;
  description?: string;
  action?: ReactNode;
};

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-md border border-dashed border-border bg-surface px-6 py-12 text-center">
      <p className="text-sm font-semibold text-text">{title}</p>
      {description ? (
        <p className="text-sm text-muted">{description}</p>
      ) : null}
      {action}
    </div>
  );
}
