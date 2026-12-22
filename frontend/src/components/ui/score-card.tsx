type ScoreCardProps = {
  label: string;
  value: number | string;
  note?: string;
};

export function ScoreCard({ label, value, note }: ScoreCardProps) {
  return (
    <div className="rounded-md border border-border bg-surface px-4 py-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-text">{value}</p>
      {note ? <p className="mt-1 text-xs text-muted">{note}</p> : null}
    </div>
  );
}
