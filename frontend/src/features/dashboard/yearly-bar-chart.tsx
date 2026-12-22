import type { YearlySummaryItem } from "@sekolahku/shared";

type YearlyBarChartProps = {
  title: string;
  items: YearlySummaryItem[];
  valueKey: "studentsIn" | "studentsOut";
  colorClass: string;
};

const VIEW_W = 560;
const VIEW_H = 260;
const PADDING = { top: 24, right: 16, bottom: 36, left: 40 };

export function YearlyBarChart({ title, items, valueKey, colorClass }: YearlyBarChartProps) {
  const values = items.map((item) => item[valueKey]);
  const max = Math.max(1, ...values);
  const innerW = VIEW_W - PADDING.left - PADDING.right;
  const innerH = VIEW_H - PADDING.top - PADDING.bottom;
  const slot = items.length > 0 ? innerW / items.length : innerW;
  const barW = Math.min(56, slot * 0.55);

  // Garis grid dan label sumbu Y (0..max).
  const ticks = uniqueTicks(max);

  return (
    <div className="rounded-md border border-border bg-surface p-4">
      <h2 className="text-base font-semibold text-text">{title}</h2>
      {items.length === 0 ? (
        <p className="mt-4 text-sm text-muted">Belum ada data.</p>
      ) : (
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="mt-4 w-full"
          role="img"
          aria-label={`${title}. ${items.map((i) => `${i.year}: ${i[valueKey]}`).join(", ")}`}
        >
          {ticks.map((tick) => {
            const y = PADDING.top + innerH - (tick / max) * innerH;
            return (
              <g key={tick}>
                <line x1={PADDING.left} y1={y} x2={VIEW_W - PADDING.right} y2={y} className="stroke-border" strokeWidth={1} />
                <text x={PADDING.left - 8} y={y + 4} textAnchor="end" className="fill-muted text-[11px]">
                  {tick}
                </text>
              </g>
            );
          })}

          {items.map((item, index) => {
            const value = item[valueKey];
            const barH = (value / max) * innerH;
            const x = PADDING.left + index * slot + (slot - barW) / 2;
            const y = PADDING.top + innerH - barH;
            return (
              <g key={item.year}>
                <rect x={x} y={y} width={barW} height={barH} rx={4} className={colorClass} />
                <text x={x + barW / 2} y={y - 6} textAnchor="middle" className="fill-text text-[12px] font-medium">
                  {value}
                </text>
                <text x={x + barW / 2} y={VIEW_H - 10} textAnchor="middle" className="fill-muted text-[12px]">
                  {item.year}
                </text>
              </g>
            );
          })}
        </svg>
      )}

      {/* Nilai juga ditampilkan sebagai teks (aksesibel). */}
      {items.length > 0 ? (
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
          {items.map((item) => (
            <li key={item.year}>
              <span className="font-medium text-text">{item.year}:</span> {item[valueKey]}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function uniqueTicks(max: number): number[] {
  if (max <= 4) {
    return Array.from({ length: max + 1 }, (_, i) => i);
  }
  const mid = Math.round(max / 2);
  return [0, mid, max].filter((v, i, arr) => arr.indexOf(v) === i);
}
