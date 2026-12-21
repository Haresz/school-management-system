import { Button } from "./button";

type ErrorStateProps = {
  message: string;
  onRetry: () => void;
};

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-md border border-border bg-surface px-6 py-12 text-center">
      <p className="text-sm font-semibold text-text">Gagal memuat data</p>
      <p className="text-sm text-muted">{message}</p>
      <Button variant="secondary" className="mt-2" onClick={onRetry}>
        Coba lagi
      </Button>
    </div>
  );
}
